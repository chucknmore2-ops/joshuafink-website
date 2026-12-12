import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { formatMedianDays, medianDaysOnMarket } from './county-seller-listings.ts'
import { brentwoodSellerListings, recentBrentwoodSellerListings } from './brentwood-seller-listings.ts'
import { columbiaSellerListings, recentColumbiaSellerListings } from './columbia-seller-listings.ts'
import { davidsonSellerListings, recentDavidsonSellerListings } from './davidson-seller-listings.ts'
import { franklinRedfinMedianDays } from './franklin-seller-page-sales.ts'
import { franklinSellerListings } from './franklin-seller-listings.ts'
import { rutherfordSellerListings } from './rutherford-seller-listings.ts'
import { smyrnaSellerListings, recentSmyrnaSellerListings } from './smyrna-seller-listings.ts'
import { springHillSellerListings, recentSpringHillSellerListings } from './spring-hill-seller-listings.ts'
import {
  sellCityMarketProofCopy,
  sellCityProofKind,
  sellCitySalesProof,
  sellCitySeo,
} from './sell-city-page.ts'
import { formatStatsDate, getAllSuburbSlugs, suburbStatsAsOf, suburbs } from './suburbs.ts'
import { cashOfferPath } from './cash-offer-cities.ts'

const TAIL = 'Free valuation. Compass, licensed since 2008. Call 615-551-2727.'

const MARKET_ONLY = [
  'nolensville-tn',
  'thompsons-station-tn',
  'gallatin-tn',
  'hendersonville-tn',
  'mount-juliet-tn',
  'lebanon-tn',
] as const

const SALES_PAGES = [
  'brentwood-tn',
  'columbia-tn',
  'nashville-tn',
  'spring-hill-tn',
  'smyrna-tn',
  'murfreesboro-tn',
  'la-vergne-tn',
] as const

function earliestYear(rows: readonly { closeDate: string }[]): string {
  return rows.map((row) => row.closeDate.slice(0, 4)).sort()[0]
}

function singleCityDescription(
  rows: readonly { closeDate: string; daysOnMarket: number }[],
  city: string,
  redfinDays: number,
): string {
  const median = formatMedianDays(medianDaysOnMarket(rows as never))
  return `${rows.length} ${city} listings since ${earliestYear(rows)} (median ${median} days) vs Redfin's ${redfinDays}-day ${city} median. ${TAIL}`
}

test('every sell city has a seller-intent title, a verified description, and one proof kind', () => {
  const slugs = getAllSuburbSlugs()
  assert.deepEqual(
    [...slugs].sort(),
    ['franklin-tn', ...SALES_PAGES, ...MARKET_ONLY].sort(),
  )

  for (const slug of slugs) {
    const suburb = suburbs[slug]
    const seo = sellCitySeo(suburb)
    const kind = sellCityProofKind(slug)
    assert.equal(seo.title, `Sell Your House in ${suburb.name} TN | ${seo.title.split(' | ')[1]} | Joshua Fink`)
    assert.match(seo.title, new RegExp(`^Sell Your House in ${suburb.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} TN \\|`))
    assert.match(seo.title, /\| Joshua Fink$/)
    assert.ok(seo.title.length <= 90, `${slug} title is ${seo.title.length}: ${seo.title}`)
    assert.ok(seo.description.length <= 160, `${slug} description is ${seo.description.length}: ${seo.description}`)
    assert.match(seo.description, /licensed since 2008/)
    assert.match(seo.description, /Compass/)
    assert.match(seo.description, /615-551-2727/)
    assert.doesNotMatch(seo.title + seo.description, /Parks|615-551-3399|6155513399|17\+ years|17 years/)
    assert.equal(cashOfferPath(slug), `/cash-offer/${slug}`)

    if (kind === 'market') {
      assert.equal(sellCitySalesProof(slug), null)
      assert.match(seo.description, /40\+ homes a year in Middle Tennessee/)
      assert.match(seo.description, new RegExp(`${suburb.medianPrice.replace(/[$,]/g, (ch) => `\\${ch}`)}`))
      assert.match(seo.description, new RegExp(`${suburb.avgDaysOnMarket} days on market \\(Redfin\\)`))
      assert.doesNotMatch(seo.description, /listings since/)
      const copy = sellCityMarketProofCopy(suburb)
      assert.match(copy.body, /40\+ homes a year in Middle Tennessee/)
      assert.match(copy.body, /licensed since 2008/)
      assert.match(copy.body, /TREC #351484/)
      assert.match(copy.body, /8119 Isabella Lane Suite 105, Brentwood, TN 37027/)
      assert.match(copy.body, /Compass/)
      assert.match(copy.body, new RegExp(`Redfin, as of ${formatStatsDate(suburbStatsAsOf(suburb))}`))
      assert.doesNotMatch(copy.body, /listings since|Parks|615-551-3399/)
    }
  }
})

test('catalog cities cite their own closings and medians, with prices kept out of the snippet and the ItemList', () => {
  const franklin = suburbs['franklin-tn']
  const franklinSeo = sellCitySeo(franklin)
  assert.equal(sellCityProofKind('franklin-tn'), 'franklin')
  assert.equal(sellCitySalesProof('franklin-tn'), null)
  assert.equal(franklinRedfinMedianDays().days, 49)
  assert.equal(
    franklinSeo.description,
    singleCityDescription(franklinSellerListings, 'Franklin', 49),
  )
  assert.match(franklinSeo.title, /15\.5-Day Median/)
  assert.doesNotMatch(franklinSeo.description, /61-day|\$/)
  assert.equal(medianDaysOnMarket(franklinSellerListings), 15.5)
  assert.equal(franklinSellerListings.length, 6)

  const cases = [
    {
      slug: 'brentwood-tn',
      rows: brentwoodSellerListings,
      visible: recentBrentwoodSellerListings(),
      city: 'Brentwood',
      onlyCity: 'Brentwood',
    },
    {
      slug: 'columbia-tn',
      rows: columbiaSellerListings,
      visible: recentColumbiaSellerListings(),
      city: 'Columbia',
      onlyCity: 'Columbia',
    },
    {
      slug: 'nashville-tn',
      rows: davidsonSellerListings,
      visible: recentDavidsonSellerListings(),
      city: 'Nashville',
      onlyCity: 'Nashville',
    },
    {
      slug: 'spring-hill-tn',
      rows: springHillSellerListings,
      visible: recentSpringHillSellerListings(),
      city: 'Spring Hill',
      onlyCity: 'Spring Hill',
    },
  ] as const

  for (const item of cases) {
    const suburb = suburbs[item.slug]
    const seo = sellCitySeo(suburb)
    const proof = sellCitySalesProof(item.slug)
    assert.ok(proof, item.slug)
    assert.equal(seo.description, singleCityDescription(item.rows, item.city, suburb.avgDaysOnMarket))
    assert.doesNotMatch(seo.description, /\$/)
    assert.equal(proof.total, item.rows.length)
    assert.equal(proof.rows.length, item.visible.length)
    assert.ok(proof.rows.every((row) => row.city === item.onlyCity))
    assert.equal(proof.cashOfferHref, `/cash-offer/${item.slug}`)
    assert.equal(proof.sellHref, `/sell/${item.slug}`)
    assert.match(proof.note, new RegExp(`Redfin's ${item.city} median is ${suburb.avgDaysOnMarket} days`))
    assert.doesNotMatch(`${proof.summary}\n${proof.note}`, /\$|Parks|client/)
    const json = JSON.stringify(proof.itemList)
    assert.equal(proof.itemList['@type'], 'ItemList')
    assert.equal(proof.itemList.name, `Homes I've sold in ${item.city}`)
    assert.equal(proof.itemList.numberOfItems, item.visible.length)
    assert.doesNotMatch(json, /"price"|"priceCurrency"|Review|AggregateRating|Parks/)
    assert.match(json, /Traditional listing/)
    for (const row of item.visible) {
      assert.equal(json.includes(`${row.street}, ${row.city}, TN`), true, row.street)
      assert.equal(json.includes(String(row.soldPrice)), false, String(row.soldPrice))
    }
  }

  const murfreesboroRows = rutherfordSellerListings.filter((row) => row.city === 'Murfreesboro')
  const murfreesboro = suburbs['murfreesboro-tn']
  const murfreesboroSeo = sellCitySeo(murfreesboro)
  const murfreesboroProof = sellCitySalesProof('murfreesboro-tn')
  assert.ok(murfreesboroProof)
  assert.equal(murfreesboroRows.length, 3)
  assert.equal(medianDaysOnMarket(murfreesboroRows), 5)
  assert.equal(murfreesboroSeo.description, singleCityDescription(murfreesboroRows, 'Murfreesboro', 64))
  assert.equal(murfreesboro.avgDaysOnMarket, 64)
  assert.equal(murfreesboroProof.total, 3)
  assert.deepEqual(
    murfreesboroProof.rows.map((row) => row.street),
    ['Kerr Ave', 'Stonetree Dr', 'Drysdale Dr'],
  )
  assert.ok(murfreesboroProof.rows.every((row) => row.city === 'Murfreesboro'))
  assert.doesNotMatch(JSON.stringify(murfreesboroProof.itemList), /Smyrna|La Vergne|"price"/)
  assert.doesNotMatch(murfreesboroSeo.description, /10 Murfreesboro|\$/)

  const laVergneRows = smyrnaSellerListings.filter((row) => row.city === 'La Vergne')
  const laVergne = suburbs['la-vergne-tn']
  const laVergneSeo = sellCitySeo(laVergne)
  const laVergneProof = sellCitySalesProof('la-vergne-tn')
  assert.ok(laVergneProof)
  assert.equal(laVergneRows.length, 5)
  assert.equal(medianDaysOnMarket(laVergneRows), 8)
  assert.equal(laVergneSeo.description, singleCityDescription(laVergneRows, 'La Vergne', 54))
  assert.equal(laVergne.avgDaysOnMarket, 54)
  assert.equal(laVergneProof.total, 5)
  assert.ok(laVergneProof.rows.every((row) => row.city === 'La Vergne'))
  assert.doesNotMatch(JSON.stringify(laVergneProof.itemList), /Smyrna|"price"/)
  assert.match(laVergneProof.summary, /5 listings in La Vergne since 2021/)
  assert.match(laVergneProof.summary, /median of 8 days/)

  const smyrnaOnly = smyrnaSellerListings.filter((row) => row.city === 'Smyrna')
  const smyrna = suburbs['smyrna-tn']
  const smyrnaSeo = sellCitySeo(smyrna)
  const smyrnaProof = sellCitySalesProof('smyrna-tn')
  assert.ok(smyrnaProof)
  assert.equal(smyrnaOnly.length, 2)
  assert.equal(laVergneRows.length, 5)
  assert.equal(medianDaysOnMarket(smyrnaSellerListings), 8)
  assert.equal(smyrna.avgDaysOnMarket, 82)
  assert.equal(
    smyrnaSeo.description,
    `2 Smyrna and 5 La Vergne listings since ${earliestYear(smyrnaSellerListings)} (median 8 days) vs Redfin's 82-day Smyrna median. ${TAIL}`,
  )
  assert.match(smyrnaSeo.title, /2 Smyrna Listings/)
  assert.doesNotMatch(smyrnaSeo.description, /7 Smyrna|\$/)
  assert.equal(smyrnaProof.total, smyrnaSellerListings.length)
  assert.equal(smyrnaProof.rows.length, recentSmyrnaSellerListings().length)
  assert.match(smyrnaProof.summary, /2 in Smyrna, 5 in La Vergne/)
  assert.equal(smyrnaProof.itemList.name, "Homes I've sold in Smyrna and La Vergne")
  assert.doesNotMatch(JSON.stringify(smyrnaProof.itemList), /"price"|"priceCurrency"/)
  assert.equal(smyrnaProof.aside?.href, '/sell/murfreesboro-tn')
  assert.equal(sellCitySalesProof('spring-hill-tn')?.aside?.href, '/sell/columbia-tn')
})

test('the sell city page mounts proof, titles, cash-offer links, and leaves the form alone', () => {
  const page = readFileSync(new URL('../app/sell/[suburb]/page.tsx', import.meta.url), 'utf8')
  const component = readFileSync(new URL('../components/SellCityProof.tsx', import.meta.url), 'utf8')

  assert.match(page, /title: \{ absolute: seo\.title \}/)
  assert.match(page, /alternates: \{ canonical: `https:\/\/www\.joshuafink\.com\/sell\/\$\{slug\}` \}/)
  assert.match(page, /name: seo\.title/)
  assert.match(page, /slug === 'franklin-tn' \? recentFranklinSellerListings\(\) : null/)
  assert.match(page, /franklinSellerListingsItemList\(franklinSales, \{ includePrice: false \}\)/)
  assert.equal(page.match(/franklinSellerListingsItemList\(/g)?.length, 1)
  assert.match(page, /slug === 'franklin-tn' \? <FranklinSellerPageSales \/> : null/)
  assert.match(page, /slug === 'franklin-tn' && <FranklinWhoToHire/)
  assert.match(page, /const catalogProof = slug === 'franklin-tn' \? null : sellCitySalesProof\(slug\)/)
  assert.match(page, /\{catalogProof \? <SellCitySalesProof proof=\{catalogProof\} \/> : null\}/)
  assert.match(page, /\{!catalogProof && slug !== 'franklin-tn' \? <SellCityMarketProof suburb=\{suburb\} \/> : null\}/)
  assert.match(page, /24-hour cash offer in \{suburb\.name\}/)
  assert.match(page, /href=\{cashOfferPath\(slug\)\}/)
  assert.match(page, /\/blog\/cost-to-sell-home-tennessee-2026-net-sheet/)
  assert.match(page, /slug === 'nashville-tn' \? 'We Buy Houses in Nashville' : 'Prefer a Cash Offer\?'/)
  assert.match(page, /sell your house fast in Columbia, TN/)
  assert.match(page, /<SuburbLeadForm/)
  assert.match(page, /name="lead_type" value="sell"/)
  assert.match(page, /name="subject" value="sell"/)
  assert.match(page, /name="suburb" value=\{suburb\.name\}/)
  assert.match(page, /href="tel:6155512727"/)
  assert.doesNotMatch(page, /615-551-3399|6155513399|Parks/)
  assert.doesNotMatch(page, /slug === 'murfreesboro-tn' \? <FranklinSellerPageSales/)
  assert.doesNotMatch(page, /<FranklinSellerListings|components\/FranklinSellerListings/)

  assert.match(component, /showPrices=\{false\}/)
  assert.match(component, /615-551-2727/)
  assert.match(component, /cashOfferPath\(suburb\.slug\)/)
  assert.match(component, /sellCityMarketProofCopy\(suburb\)/)
  assert.doesNotMatch(component, /showPrices=\{true\}|formatSoldPrice|soldPrice|Parks|615-551-3399/)

  const snapshotAt = page.indexOf('{suburb.displayName} Market Snapshot')
  const salesAt = page.indexOf("slug === 'franklin-tn' ? <FranklinSellerPageSales /> : null")
  const catalogAt = page.indexOf('{catalogProof ? <SellCitySalesProof proof={catalogProof} /> : null}')
  const hireAt = page.indexOf("slug === 'franklin-tn' && <FranklinWhoToHire />")
  const sellersAt = page.indexOf('What Sellers Need to Know')
  assert.ok(snapshotAt > 0 && salesAt > snapshotAt && catalogAt > salesAt && hireAt > catalogAt && sellersAt > hireAt)
})
