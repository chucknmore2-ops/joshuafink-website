// Structured data for listing grids and detail pages.
//
// Run: npm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { listings, type Listing } from './listings.ts'
import { soldListings } from './sold-listings.ts'
import { buildListingItemList, buildListingSchema } from './listing-schema.ts'
import { listingCanonicalUrl, listingDetailPath } from './listing-detail.ts'
import { parseListingPostalAddress } from './listing-address.ts'

// Compass does not always have every status. Fixtures keep the schema
// contract covered when the live pull has no home in that state.
function fixtureListing(status: string, price: number): Listing {
  return {
    address: '1 Schema Fixture Ln',
    city: 'Nashville, TN 37211',
    price,
    beds: 3,
    baths: 2,
    sqft: 1500,
    status,
    compassUrl: 'https://www.compass.com/homedetails/1-Schema-Fixture-Ln-Nashville-TN-37211/FIXTURE_pid/',
  }
}

// Expected ItemAvailability. Independent of availabilityFor() so a drift
// in the schema builder fails this file.
function expectedAvailability(status: string): string {
  const s = status.toLowerCase()
  if (s.includes('sold') || s.includes('closed')) return 'https://schema.org/SoldOut'
  if (s.includes('coming soon') || s.includes('under contract')) return 'https://schema.org/PreOrder'
  return 'https://schema.org/InStock'
}

function assertRealEstateOffer(listing: Listing, availability: string) {
  const url = listingCanonicalUrl(listing)
  const schema = buildListingSchema(listing, url)
  const offer = schema.offers as {
    '@type': string
    price: number
    priceCurrency: string
    url: string
    availability: string
  }
  assert.equal(schema['@type'], 'RealEstateListing')
  assert.equal(schema.url, url)
  assert.equal(schema.availability, availability)
  assert.equal(offer['@type'], 'Offer')
  assert.equal(offer.price, listing.price)
  assert.equal(offer.priceCurrency, 'USD')
  assert.equal(offer.url, url)
  assert.equal(offer.availability, availability)
}

test('sold detail schema uses SoldOut and the on-site canonical URL', () => {
  const sold = soldListings[0]
  assert.ok(sold)
  const url = listingCanonicalUrl(sold)
  assert.match(url, /^https:\/\/www\.joshuafink\.com\/listings\//)
  const schema = buildListingSchema(sold, url)
  assert.equal(schema['@type'], 'RealEstateListing')
  assert.equal(schema.url, url)
  assert.equal(schema.availability, 'https://schema.org/SoldOut')
  assert.equal('datePosted' in schema, false)
  assert.equal('validThrough' in schema, false)
  const about = schema.about as { address: Record<string, string> }
  assert.equal(about.address.addressCountry, 'US')
  assert.equal(about.address.addressLocality, 'Brentwood')
})

test('active detail schema stays InStock (or PreOrder) and is not SoldOut', () => {
  const samples = [fixtureListing('Active', 425000), ...listings.filter((l) => l.status === 'Active')]
  for (const active of samples) {
    const url = listingCanonicalUrl(active)
    const schema = buildListingSchema(active, url)
    assert.equal(schema.availability, 'https://schema.org/InStock')
    assert.notEqual(schema.availability, 'https://schema.org/SoldOut')
    assert.equal(schema.url, url)
  }
})

test('RealEstateListing Offer uses the synced list price', () => {
  for (const listing of listings) {
    assertRealEstateOffer(listing, expectedAvailability(listing.status))
  }

  // Always, even when Compass has no pending home.
  assertRealEstateOffer(fixtureListing('Active', 425000), 'https://schema.org/InStock')
  assertRealEstateOffer(fixtureListing('Active Under Contract', 271000), 'https://schema.org/PreOrder')
  assertRealEstateOffer(fixtureListing('Coming Soon', 260000), 'https://schema.org/PreOrder')

  const pending = listings.find((l) => /under contract/i.test(l.status))
  if (pending) assertRealEstateOffer(pending, 'https://schema.org/PreOrder')
})

test('gallery photos are the schema image and stay capped', () => {
  const listing = fixtureListing('Active', 425000)
  const photoUrls = Array.from({ length: 35 }, (_, i) => `https://www.compass.com/m/${i}/2048x1536.webp`)
  const schema = buildListingSchema({ ...listing, photoUrls }, listingCanonicalUrl(listing))
  assert.equal(Array.isArray(schema.image), true)
  assert.equal((schema.image as string[]).length, 30)
})

test('ItemList sold items point at on-site pages, not Compass', () => {
  const list = buildListingItemList(soldListings, 'Recently Sold')
  assert.equal(list.numberOfItems, soldListings.length)
  for (let i = 0; i < soldListings.length; i++) {
    const item = list.itemListElement[i].item
    const path = listingDetailPath(soldListings[i])
    assert.ok(path)
    assert.equal(item.url, `https://www.joshuafink.com${path}`)
    assert.doesNotMatch(item.url, /compass\.com/i)
  }
})

test('lot/unit prefixes do not become the schema locality', () => {
  const address = parseListingPostalAddress(
    '9293 Fordham Dr',
    'Lot 54, Brentwood, TN 37027',
  )
  assert.equal(address.addressLocality, 'Brentwood')
  assert.equal(address.addressRegion, 'TN')
  assert.equal(address.postalCode, '37027')
})

test('plain City, ST ZIP still parses', () => {
  const address = parseListingPostalAddress('9209 Duncaster Ct', 'Brentwood, TN 37027')
  assert.equal(address.addressLocality, 'Brentwood')
  assert.equal(address.addressRegion, 'TN')
  assert.equal(address.postalCode, '37027')
})
