import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { formatCloseMonthYear } from './closings.ts'
import { medianDaysOnMarket } from './county-seller-listings.ts'
import {
  franklinSellerListingsItemList,
  recentFranklinSellerListings,
} from './franklin-seller-listings.ts'
import {
  FRANKLIN_SNAPSHOT_DOM_LABEL,
  franklinRedfinMedianDays,
  franklinSellerPageDomComparison,
  franklinSellerPageMarketDescription,
  franklinSnapshotDomNote,
} from './franklin-seller-page-sales.ts'
import { suburbs } from './suburbs.ts'

const SALE_PRICES = ['1147900', '624900', '1975000', '270000', '675000', '760000']
const HOUSE_NUMBERS = ['159', '931', '833', '601', '1012', '103']

test('the Franklin seller page compares the closing median to the Redfin median only', () => {
  const franklin = suburbs['franklin-tn']
  const rows = recentFranklinSellerListings()
  const days = rows.map((row) => row.daysOnMarket).sort((a, b) => a - b)
  const redfin = franklinRedfinMedianDays()
  const comparison = franklinSellerPageDomComparison()
  const faq = franklin.faqs.find((item) => item.q === 'How long does it take to sell a home in Franklin?')

  assert.deepEqual(days, [0, 2, 15, 16, 19, 29])
  assert.equal(medianDaysOnMarket(rows), 15.5)
  assert.equal(redfin.days, 49)
  assert.equal(redfin.asOf, 'November 19, 2026')
  assert.equal(franklin.avgDaysOnMarket, 61)
  assert.match(faq?.a ?? '', /The median days on market in Franklin is 49 \(Redfin, as of November 19, 2026\)/)
  assert.match(franklin.description, /the median days on market is 61/)
  assert.equal(
    comparison,
    "The median for these 6 Franklin closings since 2024 is 15.5 days on market, compared with Redfin's Franklin median of 49 days as of November 19, 2026.",
  )
  assert.doesNotMatch(comparison, /61|average|\$|Parks|client/)
  for (const price of SALE_PRICES) assert.equal(comparison.includes(price), false, price)
  for (const number of HOUSE_NUMBERS) assert.equal(comparison.includes(number), false, number)

  const shown = franklinSellerPageMarketDescription()
  assert.equal(shown, franklin.description.replace('the median days on market is 61', 'the average days on market is 61'))
  assert.match(shown, /the average days on market is 61/)
  assert.doesNotMatch(shown, /the median days on market is 61/)
  assert.match(shown, /\$849,409/)
  assert.equal(FRANKLIN_SNAPSHOT_DOM_LABEL, 'Average days on market')
  assert.equal(franklinSnapshotDomNote(franklin.avgDaysOnMarket), "This snapshot's 61 days on market is an average.")
  assert.doesNotMatch(franklinSnapshotDomNote(franklin.avgDaysOnMarket), /49|median/)
})

test('the Franklin seller-page ItemList names the street and the city and omits the price', () => {
  const rows = recentFranklinSellerListings()
  const list = franklinSellerListingsItemList(rows, { includePrice: false })
  const json = JSON.stringify(list)

  assert.equal(list['@type'], 'ItemList')
  assert.equal('@id' in list, false)
  assert.equal(list.numberOfItems, 6)
  assert.equal(list.name, "Homes I've sold in Franklin")
  assert.doesNotMatch(json, /"price"|"priceCurrency"/)
  assert.doesNotMatch(json, /Review|AggregateRating/)
  assert.doesNotMatch(json, /Parks/)
  assert.match(json, /Traditional listing/)
  assert.doesNotMatch(json, /cash purchase|cash offer/i)
  for (const price of SALE_PRICES) assert.equal(json.includes(price), false, price)
  for (const number of HOUSE_NUMBERS) {
    assert.equal(json.includes(`"${number} `) || json.includes(` ${number},`) || json.includes('#H6'), false, number)
  }

  const names = list.itemListElement.map((item) => item.item.name)
  assert.deepEqual(names, [
    'N Berwick Ln, Franklin, TN',
    'Glass St, Franklin, TN',
    'Highgrove Cir, Franklin, TN',
    'Boyd Mill Ave, Franklin, TN',
    'Walton Rd, Franklin, TN',
    'Moss Ln, Franklin, TN',
  ])
  assert.deepEqual(
    rows.map((row) => [formatCloseMonthYear(row.closeDate), row.daysOnMarket]),
    [
      ['August 2026', 0],
      ['January 2026', 15],
      ['March 2025', 2],
      ['January 2025', 19],
      ['July 2024', 29],
      ['March 2024', 16],
    ],
  )
})

test('the Franklin seller page mounts the sales section beside the market snapshot', () => {
  const page = readFileSync(new URL('../app/sell/[suburb]/page.tsx', import.meta.url), 'utf8')
  const wrapper = readFileSync(new URL('../components/FranklinSellerPageSales.tsx', import.meta.url), 'utf8')
  const component = readFileSync(new URL('../components/CountySellerListings.tsx', import.meta.url), 'utf8')

  assert.equal(page.match(/franklinSellerListingsItemList\(/g)?.length, 1)
  assert.match(page, /slug === 'franklin-tn' \? recentFranklinSellerListings\(\) : null/)
  assert.match(page, /franklinSellerListingsItemList\(franklinSales, \{ includePrice: false \}\)/)
  assert.doesNotMatch(page, /franklinSellerListingsItemList\(franklinSales\)/)
  assert.match(page, /slug === 'franklin-tn' \? <FranklinSellerPageSales \/> : null/)
  assert.doesNotMatch(page, /slug === 'murfreesboro-tn' \? <FranklinSellerPageSales/)
  assert.doesNotMatch(page, /<FranklinSellerListings|components\/FranklinSellerListings/)
  assert.doesNotMatch(page, /Parks/)
  assert.doesNotMatch(page, /615-551-3399|6155513399/)
  assert.match(page, /franklinSellerPageMarketDescription\(suburb\.description\)/)
  assert.match(page, /franklinSnapshotDomNote\(suburb\.avgDaysOnMarket\)/)
  assert.match(page, /FRANKLIN_SNAPSHOT_DOM_LABEL/)
  assert.match(page, /\{suburb\.avgDaysOnMarket\}/)

  assert.match(wrapper, /county="Franklin"/)
  assert.match(wrapper, /heading="Joshua's recent Franklin sales"/)
  assert.match(wrapper, /headingId="franklin-seller-page-sales"/)
  assert.match(wrapper, /sellHref="\/sell\/franklin-tn"/)
  assert.match(wrapper, /cashOfferHref="\/cash-offer\/franklin-tn"/)
  assert.match(wrapper, /showPrices=\{false\}/)
  assert.match(wrapper, /franklinSellerPageDomComparison\(\)/)
  assert.match(wrapper, /CountySellerListings/)
  assert.doesNotMatch(wrapper, /Parks|client|formatSoldPrice|soldPrice|includePrice/)
  assert.doesNotMatch(wrapper, /615-551-3399|6155513399/)

  assert.match(component, /showPrices \? <span>Price<\/span> : null/)
  assert.match(component, /traditional listings I sold, not cash purchases/)
  assert.match(component, /Compass Real Estate/)
  assert.match(component, /615-551-2727/)
  assert.doesNotMatch(component, /Parks/)
  assert.doesNotMatch(component, /615-551-3399|6155513399/)

  const snapshotAt = page.indexOf('{suburb.displayName} Market Snapshot')
  const salesAt = page.indexOf("slug === 'franklin-tn' ? <FranklinSellerPageSales /> : null")
  const hireAt = page.indexOf("slug === 'franklin-tn' && <FranklinWhoToHire />")
  const sellersAt = page.indexOf('What Sellers Need to Know')
  assert.ok(snapshotAt > 0 && salesAt > snapshotAt && hireAt > salesAt && sellersAt > hireAt)
})
