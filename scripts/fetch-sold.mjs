#!/usr/bin/env node
/**
 * fetch-sold.mjs
 * Scrapes sold/past-sales listings from Joshua Fink's Compass profile
 * (from the "Transactions" section) and writes to lib/sold-listings.ts
 *
 * A failed detail fetch or empty skip salvages the prior sold entry for
 * that Compass URL instead of dropping a previously known home.
 * Does not invent sold data.
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadExistingListingsMap, salvagePriorListing } from './listings-file.mjs';
import { excludeHeldListings } from '../lib/held-listings.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOLD_FILE = path.join(__dirname, '..', 'lib', 'sold-listings.ts');
const COMPASS_URL = 'https://www.compass.com/agents/joshua-fink/';

async function main() {
  console.log('[fetch-sold] Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    viewport: { width: 1280, height: 900 },
  });

  const page = await ctx.newPage();
  // See fetch-images.mjs — networkidle is unreliable from cloud IPs.
  await page.goto(COMPASS_URL, { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForTimeout(3000);

  // Scroll down to load transactions section
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(3000);

  // Click "Load more" in transactions if available, up to a few times
  for (let i = 0; i < 5; i++) {
    try {
      const more = await page.$('[data-tn="closedDeals-paginatedSection"] button:has-text("more"), [data-tn*="closedDeals"] button, .closedDeals-paginatedSection button');
      if (more) {
        await more.click();
        await page.waitForTimeout(2000);
      } else break;
    } catch { break; }
  }

  // Extract sold listings from Transactions/closedDeals section
  const soldCards = await page.evaluate(() => {
    const cards = document.querySelectorAll('[data-tn="closedDeals-card"], .closedDeals-card');
    return Array.from(cards).map(card => {
      const link = card.querySelector('a[href*="homedetails"]');
      const img = card.querySelector('img[src*="compass.com"], img[data-src*="compass.com"]');
      const href = link?.getAttribute('href') || '';
      const url = href.startsWith('http') ? href : (href ? 'https://www.compass.com' + href : '');

      // Get image - prefer src, fallback to data-src  
      let imgUrl = img?.getAttribute('src') || img?.getAttribute('data-src') || '';
      // Upgrade resolution
      imgUrl = imgUrl.replace('/165x165.', '/480x320.').replace('.jpg', '.webp');

      // Parse from the card's listing card component
      const titleEl = card.querySelector('[data-testid="cx-react-listingCard-title"]');
      const priceText = titleEl?.textContent?.replace(/[^0-9]/g, '') || '0';

      // Address from the subtitle
      const subtitleEl = card.querySelector('[data-testid="cx-react-listingCard-subtitle"], [data-tn="listing-card-street-address"]');
      const addressText = subtitleEl?.textContent?.trim() || '';

      // Beds/baths/sqft from substats.
      // Compass renders each substat value twice (responsive duplicate spans),
      // so a naive textContent read yields doubled values ("6"->"66",
      // "9,812"->"9,8129,812"). Prefer the first child element's text, and as
      // a safety net collapse any string that is exactly two identical halves.
      const undouble = (s) => {
        s = (s || '').trim();
        if (s && s.length % 2 === 0) {
          const half = s.length / 2;
          if (s.slice(0, half) === s.slice(half)) return s.slice(0, half);
        }
        return s;
      };
      const substats = card.querySelectorAll('[data-testid="cx-react-listingCard-substatsSection"] > div');
      let beds = 0, baths = 0, sqft = 0, acres = 0;
      for (const stat of substats) {
        const dd = stat.querySelector('dd');
        const firstChild = dd?.querySelector('span, div');
        const val = undouble((firstChild?.textContent || dd?.textContent || '').trim());
        const label = stat.querySelector('dt')?.textContent?.trim()?.toLowerCase() || '';
        if (label.includes('bed')) beds = parseInt(val) || 0;
        else if (label.includes('bath')) baths = parseFloat(val) || 0;
        else if (label.includes('sq')) sqft = parseInt(val.replace(/,/g, '')) || 0;
        else if (label.includes('acre')) acres = parseFloat(val) || 0;
      }

      return {
        url,
        imgUrl,
        price: parseInt(priceText) || 0,
        addressText,
        beds,
        baths,
        sqft,
        acres,
      };
    });
  });

  console.log(`[fetch-sold] Found ${soldCards.length} sold cards on page`);

  const priorByUrl = loadExistingListingsMap(SOLD_FILE, 'soldListings');
  console.log(`[fetch-sold] Loaded ${priorByUrl.size} prior sold listing(s) for salvage`);

  // For cards missing address, visit the detail page
  const listings = [];
  for (const card of soldCards) {
    let address = '';
    let city = '';

    if (card.addressText) {
      const parts = card.addressText.split(',');
      address = parts[0]?.trim() || '';
      city = parts.slice(1).join(',').trim();
    }

    // If no address from card, try the detail page
    if (!address && card.url) {
      try {
        const lp = await ctx.newPage();
        await lp.goto(card.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await lp.waitForTimeout(1000);
        const meta = await lp.evaluate(() => {
          const og = document.querySelector('meta[property="og:title"]')?.content || '';
          return og.replace(/\s*\|\s*Compass.*$/, '');
        });
        const commaIdx = meta.indexOf(',');
        address = commaIdx > 0 ? meta.substring(0, commaIdx).trim() : meta;
        city = commaIdx > 0 ? meta.substring(commaIdx + 1).trim() : '';
        await lp.close();
      } catch (e) {
        console.error(`  ❌ Failed detail: ${card.url} — ${e.message}`);
      }
    }

    if (!address) {
      const prior = salvagePriorListing(priorByUrl, card.url);
      if (prior) {
        console.warn(`  ↩︎ salvaged prior sold listing for ${card.url}: ${prior.address} — $${Number(prior.price).toLocaleString()}`);
        listings.push(prior);
        continue;
      }
      if (!card.price) {
        console.error(`  ❌ Skipping sold card with no address/price and no salvage: ${card.url || '(missing compassUrl)'}`);
        continue;
      }
      // Price on the card but no address and no prior entry — do not invent
      // a "Nashville Area" placeholder; skip this card.
      console.error(`  ❌ Skipping sold card with no address and no salvage: ${card.url || '(missing compassUrl)'}`);
      continue;
    }

    const listing = {
      address,
      city: city || 'TN',
      price: card.price,
      status: 'Sold',
      compassUrl: card.url || COMPASS_URL,
      imageUrl: card.imgUrl || '',
    };
    if (card.beds) listing.beds = card.beds;
    if (card.baths) listing.baths = card.baths;
    if (card.sqft) listing.sqft = card.sqft;
    if (card.acres) listing.acres = card.acres;

    console.log(`  🏠 ${listing.address} — $${card.price.toLocaleString()}`);
    listings.push(listing);
  }

  await browser.close();

  // De-duplicate by property, not by transaction. Compass lists every closed
  // deal, so a home Joshua sold twice (1901 New Bristol Ln: $1.55M, then $1.8M)
  // shows up twice — the /listings grid renders it twice and, worse, its
  // "total sold volume" figure counts the same house twice. Cards arrive in
  // price-descending order, so keeping the first occurrence keeps the most
  // recent (higher) sale.
  const byProperty = new Map();
  for (const l of listings) {
    const key = `${l.address}|${l.city}`.toLowerCase().replace(/[^a-z0-9|]+/g, '');
    if (byProperty.has(key)) {
      console.log(`  ↩︎ skipping earlier sale of ${l.address} — $${l.price.toLocaleString()}`);
      continue;
    }
    byProperty.set(key, l);
  }
  const uniqueListings = excludeHeldListings([...byProperty.values()]);
  const heldCount = byProperty.size - uniqueListings.length;
  if (heldCount > 0) {
    console.log(`[fetch-sold] Holding ${heldCount} sold listing(s) off the site (config/held-listings.txt).`);
  }

  if (uniqueListings.length === 0) {
    console.log('[fetch-sold] No publishable sold listings after the hold list. Leaving lib/sold-listings.ts unchanged.');
    process.exit(heldCount > 0 ? 1 : 0);
  }

  // Generate TypeScript
  const timestamp = new Date().toISOString();
  const listingsCode = uniqueListings.map(l => {
    const parts = [];
    parts.push(`    address: ${JSON.stringify(l.address)}`);
    parts.push(`    city: ${JSON.stringify(l.city)}`);
    parts.push(`    price: ${l.price}`);
    if (l.beds) parts.push(`    beds: ${l.beds}`);
    if (l.baths) parts.push(`    baths: ${l.baths}`);
    if (l.sqft) parts.push(`    sqft: ${l.sqft}`);
    if (l.acres) parts.push(`    acres: ${l.acres}`);
    parts.push(`    status: "Sold"`);
    parts.push(`    compassUrl: ${JSON.stringify(l.compassUrl)}`);
    if (l.imageUrl) parts.push(`    imageUrl: ${JSON.stringify(l.imageUrl)}`);
    return `  {\n${parts.join(',\n')},\n  }`;
  }).join(',\n');

  const tsContent = `// AUTO-GENERATED — Last synced: ${timestamp}
// Source: ${COMPASS_URL}
// Do not edit manually — run: node scripts/fetch-sold.mjs

import type { Listing } from './listings';

export const soldListings: Listing[] = [
${listingsCode}
];
`;

  fs.writeFileSync(SOLD_FILE, tsContent, 'utf8');
  console.log(`\n[fetch-sold] ✅ Written ${uniqueListings.length} sold listings to lib/sold-listings.ts`);
}

main().catch(err => {
  console.error('[fetch-sold] Fatal:', err);
  process.exit(1);
});
