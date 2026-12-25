import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  BRENTWOOD_CHOOSE_PATH,
  CHOOSE_REALTOR_UPDATED,
  FRANKLIN_CHOOSE_PATH,
  NASHVILLE_CHOOSE_PATH,
  NASHVILLE_CHOOSE_UPDATED,
  brentwoodChooseRealtorPage,
  chooseRealtorProse,
  franklinChooseRealtorPage,
  nashvilleChooseRealtorPage,
} from './choose-realtor.ts'
import { brentwoodSellerListings } from './brentwood-seller-listings.ts'
import { davidsonSellerListings } from './davidson-seller-listings.ts'
import { franklinSellerListings } from './franklin-seller-listings.ts'
import { formatMedianDays, medianDaysOnMarket } from './county-seller-listings.ts'
import { cashOfferPath } from './cash-offer-cities.ts'
import { GEO_QUERIES } from './geo-queries.ts'
import { getSiteUrlCatalog } from './site-urls.ts'
import { reviews } from './reviews.ts'

const HOUSE_NUMBERS = ['1901', '9560', '9209', '9208', '8117', '9242', '9499', '1743', '9407', '159']
const NASHVILLE_HOUSE_NUMBERS = ['6612', '13336', '6417', '8120', '5600B', '805']
const FORBIDDEN = /Parks|RE\/MAX|REMAX|615-551-3399|6155513399|17\+ years|17 years|17-year|1,202|\b1202\b|grantham|hammond|1419 Newhaven|Newhaven/i

function longSentences(text: string): string[] {
  return text
    .split(/(?<=[.?!])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length >= 140)
}

function pageText(page: ReturnType<typeof franklinChooseRealtorPage>): string {
  const component = readFileSync(new URL('../components/ChooseRealtorPage.tsx', import.meta.url), 'utf8')
  return [
    component,
    chooseRealtorProse(page),
    page.dek,
    page.h1,
    page.credentialIntro,
    ...page.credentials.map((fact) => `${fact.label} ${fact.value}`),
    ...page.marketStats.map((stat) => `${stat.label} ${stat.value} ${stat.source}`),
    ...page.paths.map((link) => link.href),
    ...page.neighborhoods.map((link) => link.href),
    page.marketHref,
    page.otherGuide.href,
    ...(page.relatedGuides ?? []).map((link) => link.href),
    JSON.stringify(page.jsonLd),
  ].join('\n')
}

function absoluteTitle(page: ReturnType<typeof franklinChooseRealtorPage>): string {
  const title = page.metadata.title
  if (title && typeof title === 'object' && 'absolute' in title && typeof title.absolute === 'string') {
    return title.absolute
  }
  throw new Error('choose-realtor title is not absolute')
}

test('Franklin, Brentwood, and Nashville listing medians come from the seller catalogs', () => {
  const franklin = franklinChooseRealtorPage()
  const brentwood = brentwoodChooseRealtorPage()
  const nashville = nashvilleChooseRealtorPage()

  assert.equal(franklinSellerListings.length, 6)
  assert.equal(formatMedianDays(medianDaysOnMarket(franklinSellerListings)), '15.5')
  assert.equal(franklin.proofCount, franklinSellerListings.length)
  assert.equal(franklin.proofMedianLabel, '15.5')
  assert.equal(franklin.proofSinceYear, '2024')
  assert.equal(franklin.proofRows.length, 6)

  assert.equal(brentwoodSellerListings.length, 10)
  assert.equal(formatMedianDays(medianDaysOnMarket(brentwoodSellerListings)), '15.5')
  assert.equal(brentwood.proofCount, brentwoodSellerListings.length)
  assert.equal(brentwood.proofMedianLabel, '15.5')
  assert.equal(brentwood.proofSinceYear, '2022')
  assert.equal(brentwood.proofRows.length, 10)

  const repeated = brentwood.proofRows.filter((row) =>
    brentwood.proofRows.filter((other) => other.street === row.street).length > 1,
  )
  assert.equal(new Set(repeated.map((row) => row.street)).size, 2)

  assert.equal(davidsonSellerListings.length, 67)
  assert.equal(formatMedianDays(medianDaysOnMarket(davidsonSellerListings)), '10')
  assert.equal(nashville.proofCount, davidsonSellerListings.length)
  assert.equal(nashville.proofMedianLabel, '10')
  assert.equal(nashville.proofSinceYear, '2021')
  assert.equal(nashville.proofRows.length, 67)
  const nashvilleRepeated = nashville.proofRows.filter((row) =>
    nashville.proofRows.filter((other) => other.street === row.street).length > 1,
  )
  assert.deepEqual(
    Array.from(new Set(nashvilleRepeated.map((row) => row.street))).sort(),
    ['Kimberly Dr', 'Leslie Ave', 'Neelys Bend Rd', 'Ray Ave'],
  )
})

test('the choose-realtor pages are different, sourced, and free of forbidden claims', () => {
  const franklin = franklinChooseRealtorPage()
  const brentwood = brentwoodChooseRealtorPage()
  const nashville = nashvilleChooseRealtorPage()
  const franklinHtml = pageText(franklin)
  const brentwoodHtml = pageText(brentwood)
  const nashvilleHtml = pageText(nashville)

  assert.equal(franklin.faqs.length, 6)
  assert.equal(brentwood.faqs.length, 6)
  assert.equal(nashville.faqs.length, 6)
  assert.equal(franklin.checklist.length, 5)
  assert.equal(brentwood.checklist.length, 5)
  assert.equal(nashville.checklist.length, 5)
  assert.deepEqual(
    franklin.checklist.map((item) => item.question),
    franklin.checklist.map((item) => item.question).filter((question, index, all) => all.indexOf(question) === index),
  )
  const franklinQuestions = new Set(franklin.faqs.map((faq) => faq.q))
  const brentwoodQuestions = new Set(brentwood.faqs.map((faq) => faq.q))
  for (const faq of brentwood.faqs) assert.equal(franklinQuestions.has(faq.q), false)
  for (const faq of nashville.faqs) {
    assert.equal(franklinQuestions.has(faq.q), false)
    assert.equal(brentwoodQuestions.has(faq.q), false)
  }

  const pages = [franklin, brentwood, nashville]
  for (let i = 0; i < pages.length; i += 1) {
    for (let j = i + 1; j < pages.length; j += 1) {
      const shared = longSentences(chooseRealtorProse(pages[i])).filter((sentence) =>
        chooseRealtorProse(pages[j]).includes(sentence),
      )
      assert.deepEqual(shared, [], `${pages[i].id} vs ${pages[j].id}`)
    }
  }

  for (const html of [franklinHtml, brentwoodHtml, nashvilleHtml]) {
    assert.match(html, /id="answer"/)
    assert.match(html, /licensed since 2008/)
    assert.match(html, /TREC #351484/)
    assert.match(html, /615-551-2727/)
    assert.match(html, /8119 Isabella Lane Suite 105, Brentwood, TN 37027/)
    assert.match(html, /40\+ homes a year in Middle Tennessee/)
    assert.match(html, /218 team reviews/)
    assert.match(html, /18 years/)
    assert.match(html, /Zillow/)
    assert.match(html, /Redfin/)
    assert.match(html, /Email \(optional\)/)
    assert.match(html, /Phone or email — whichever you prefer\./)
    assert.doesNotMatch(html, FORBIDDEN)
    assert.doesNotMatch(html, /Joshua Fink is the best/i)
    assert.doesNotMatch(html, /type="email"[^>]*required|required[^>]*type="email"/)
    for (const review of reviews) {
      assert.equal(html.includes(review.reviewer), false, review.reviewer)
    }
  }

  assert.match(franklinHtml, /\/sell\/franklin-tn/)
  assert.match(franklinHtml, /\/buy\/franklin-tn/)
  assert.match(franklinHtml, /\/cash-offer\/franklin-tn/)
  assert.match(brentwoodHtml, /\/sell\/brentwood-tn/)
  assert.match(brentwoodHtml, /\/buy\/brentwood-tn/)
  assert.match(brentwoodHtml, /\/cash-offer\/brentwood-tn/)
  assert.match(nashvilleHtml, /\/sell\/nashville-tn/)
  assert.match(nashvilleHtml, /\/buy\/nashville-tn/)
  assert.match(nashvilleHtml, /\/cash-offer\/nashville-tn/)
  assert.match(nashvilleHtml, /\/market\/nashville-tn/)
  assert.match(nashvilleHtml, /\/best-realtor-franklin-tn/)
  assert.match(nashvilleHtml, /\/best-realtor-brentwood-tn/)
  assert.equal(franklin.paths.find((link) => link.href.startsWith('/cash-offer'))?.href, cashOfferPath('franklin-tn'))
  assert.equal(brentwood.paths.find((link) => link.href.startsWith('/cash-offer'))?.href, cashOfferPath('brentwood-tn'))
  assert.equal(nashville.paths.find((link) => link.href.startsWith('/cash-offer'))?.href, cashOfferPath('nashville-tn'))

  const nashvilleTitle = absoluteTitle(nashville)
  const nashvilleDescription = nashville.metadata.description ?? ''
  assert.equal(nashvilleTitle, 'How to Choose the Best Nashville, TN Realtor | Joshua Fink')
  assert.ok(nashvilleTitle.length >= 55 && nashvilleTitle.length <= 60, String(nashvilleTitle.length))
  assert.ok(nashvilleDescription.length >= 145 && nashvilleDescription.length <= 155, String(nashvilleDescription.length))
  assert.match(nashvilleDescription, /Nashville/)
  assert.match(nashvilleDescription, /67 Nashville listings since 2021/)
  assert.match(nashvilleDescription, /median 10 days/)
  assert.match(nashvilleDescription, /615-551-2727/)

  assert.doesNotMatch(franklinHtml, /iondocs|22\.03|RealTrends|42 transactions/i)
  assert.doesNotMatch(nashvilleHtml, /iondocs|22\.03|RealTrends|42 transactions/i)
  assert.match(brentwoodHtml, /iondocs/)
  assert.match(brentwoodHtml, /\$22\.03 million/)
  assert.match(brentwoodHtml, /42 transactions/)
  assert.match(brentwoodHtml, /RealTrends Verified Rankings/)
  assert.match(brentwoodHtml, /individuals/)
  assert.match(nashvilleHtml, /S 17th St/)
  assert.match(nashvilleHtml, /Davidson County/)
  assert.match(nashvilleHtml, /715,884/)
  assert.match(nashvilleHtml, /745,904/)

  for (const [page, html, listings, houseNumbers] of [
    [franklin, franklinHtml, franklinSellerListings, HOUSE_NUMBERS],
    [brentwood, brentwoodHtml, brentwoodSellerListings, HOUSE_NUMBERS],
    [nashville, nashvilleHtml, davidsonSellerListings, NASHVILLE_HOUSE_NUMBERS],
  ] as const) {
    for (const price of listings.map((row) => String(row.soldPrice))) {
      assert.equal(html.includes(price), false, price)
      const withCommas = Number(price).toLocaleString('en-US')
      assert.equal(html.includes(withCommas), false, withCommas)
    }
    for (const houseNumber of houseNumbers) {
      assert.equal(html.includes(houseNumber), false, houseNumber)
    }
    const itemList = page.jsonLd.find((block) => block['@type'] === 'ItemList')
    assert.ok(itemList)
    assert.equal(itemList.numberOfItems, listings.length)
    assert.doesNotMatch(JSON.stringify(itemList), /"price"|"priceCurrency"/)

    const faq = page.jsonLd.find((block) => block['@type'] === 'FAQPage') as {
      mainEntity: { name: string; acceptedAnswer: { text: string } }[]
    }
    assert.deepEqual(
      faq.mainEntity.map((entity) => entity.name),
      page.faqs.map((item) => item.q),
    )
    assert.deepEqual(
      faq.mainEntity.map((entity) => entity.acceptedAnswer.text),
      page.faqs.map((item) => item.a),
    )
    for (const item of page.faqs) {
      assert.match(html, new RegExp(item.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    }
  }
})

test('choose-realtor pages are in the sitemap, schema check, lighthouse, and llms.txt', () => {
  for (const path of [FRANKLIN_CHOOSE_PATH, BRENTWOOD_CHOOSE_PATH]) {
    const matches = getSiteUrlCatalog().filter((entry) => entry.path === path)
    assert.equal(matches.length, 1, path)
    assert.equal(matches[0].changeFrequency, 'monthly')
    assert.equal(matches[0].priority, 0.8)
    assert.equal(matches[0].lastModified?.toISOString(), `${CHOOSE_REALTOR_UPDATED}T12:00:00.000Z`)
  }
  const nashvilleMatches = getSiteUrlCatalog().filter((entry) => entry.path === NASHVILLE_CHOOSE_PATH)
  assert.equal(nashvilleMatches.length, 1, NASHVILLE_CHOOSE_PATH)
  assert.equal(nashvilleMatches[0].changeFrequency, 'monthly')
  assert.equal(nashvilleMatches[0].priority, 0.8)
  assert.equal(nashvilleMatches[0].lastModified?.toISOString(), `${NASHVILLE_CHOOSE_UPDATED}T12:00:00.000Z`)

  const franklinQuery = GEO_QUERIES.find((query) => query.id === 'agent-franklin')
  const brentwoodQuery = GEO_QUERIES.find((query) => query.id === 'agent-brentwood')
  const nashvilleQuery = GEO_QUERIES.find((query) => query.id === 'agent-nashville')
  assert.equal(franklinQuery?.targetPath, FRANKLIN_CHOOSE_PATH)
  assert.equal(brentwoodQuery?.targetPath, BRENTWOOD_CHOOSE_PATH)
  assert.equal(nashvilleQuery?.targetPath, NASHVILLE_CHOOSE_PATH)

  const validator = readFileSync(new URL('../scripts/validate-schema.mjs', import.meta.url), 'utf8')
  const lighthouse = readFileSync(new URL('../.lighthouserc.json', import.meta.url), 'utf8')
  const llms = readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8')
  const footer = readFileSync(new URL('../components/Footer.tsx', import.meta.url), 'utf8')
  const sellPage = readFileSync(new URL('../app/sell/[suburb]/page.tsx', import.meta.url), 'utf8')
  for (const path of [FRANKLIN_CHOOSE_PATH, BRENTWOOD_CHOOSE_PATH, NASHVILLE_CHOOSE_PATH]) {
    assert.match(validator, new RegExp(path.replace('/', '\\/')))
    assert.match(lighthouse, new RegExp(path.replace('/', '\\/')))
    assert.match(llms, new RegExp(`https://www\\.joshuafink\\.com${path.replace('/', '\\/')}`))
  }
  assert.match(footer, /\/best-realtor-nashville-tn/)
  assert.match(sellPage, /NASHVILLE_CHOOSE_PATH/)
  const franklinLine = llms.split('\n').find((line) => line.includes(FRANKLIN_CHOOSE_PATH) && line.startsWith('- **'))
  const brentwoodLine = llms.split('\n').find((line) => line.includes(BRENTWOOD_CHOOSE_PATH) && line.startsWith('- **'))
  const nashvilleLine = llms.split('\n').find((line) => line.includes(NASHVILLE_CHOOSE_PATH) && line.startsWith('- **'))
  assert.ok(franklinLine)
  assert.ok(brentwoodLine)
  assert.ok(nashvilleLine)
  assert.doesNotMatch(franklinLine, /iondocs|22\.03/)
  assert.match(brentwoodLine, /iondocs/)
  assert.match(brentwoodLine, /15\.5/)
  assert.match(franklinLine, /15\.5/)
  assert.match(nashvilleLine, /67 listings since 2021/)
  assert.match(nashvilleLine, /median 10 days/)
  assert.doesNotMatch(llms, FORBIDDEN)
})
