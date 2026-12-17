import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { cashOfferHubLastUpdated } from './cash-offer-cities.ts'
import {
  cashOfferHubFaqs,
  cashOfferHubUpdatedLabel,
  nashvilleCashOfferCalculationAnswer,
} from './cash-offer-hub.ts'
import { OFFICE_ADDRESS } from './office.ts'
import { formatStatsDate, getSuburb, marketStatsSource, suburbStatsAsOf } from './suburbs.ts'

const PAGE = readFileSync(new URL('../app/cash-offer/page.tsx', import.meta.url), 'utf8')

test('cash-offer hub stamp reads Updated December 2026 from the content date', () => {
  assert.equal(cashOfferHubLastUpdated, '2026-12-07')
  assert.equal(cashOfferHubUpdatedLabel(), 'December 2026')
  assert.match(PAGE, /Updated \{cashOfferHubUpdatedLabel\(\)\}/)
  assert.match(PAGE, /dateModified: cashOfferHubLastUpdated/)
  assert.match(PAGE, /id="we-buy-houses"/)
  assert.match(PAGE, /We buy houses across/)
})

test('cash-offer hub directory lists every city from published county and area names', async () => {
  const { cashOfferHubDirectory } = await import('./cash-offer-hub.ts')
  const { getAllCashOfferCitySlugs } = await import('./cash-offer-cities.ts')
  const cities = cashOfferHubDirectory()
  assert.deepEqual(
    cities.map((city) => city.slug),
    getAllCashOfferCitySlugs(),
  )
  const blurbs = cities.map((city) => city.blurb).join('\n')
  assert.doesNotMatch(blurbs, /\$/)
  assert.doesNotMatch(blurbs, /615-551-3399/)
  assert.match(blurbs, /Davidson County/)
  assert.match(blurbs, /Sumner County/)
})

test('cash-offer proof block reuses on-site credentials and offer timing', () => {
  assert.equal(OFFICE_ADDRESS, '8119 Isabella Lane Suite 105, Brentwood, TN 37027')
  assert.match(PAGE, /TREC #351484/)
  assert.match(PAGE, /Compass Real Estate/)
  assert.match(PAGE, /Office: Compass, \{OFFICE_ADDRESS\}/)
  assert.match(PAGE, /CASH_OFFER_PHONE\.display/)
  assert.match(PAGE, /licensed since 2008/)
  assert.match(PAGE, /40\+ homes a year in Middle Tennessee/)
  assert.match(PAGE, /with Compass, licensed since 2008, with 40\+ homes a year in Middle Tennessee/)
  assert.match(PAGE, /He gives a fair cash offer in 24 hours and can close in as little as 7 days, with no repairs, commissions, or showings/)
  assert.match(PAGE, /Fair cash offer in 24 hours/)
  assert.match(PAGE, /Close in as little as 7 days/)
  assert.match(PAGE, /TennesseeClosingsProof/)
  assert.doesNotMatch(PAGE, /Parks/)
  assert.doesNotMatch(PAGE, /17\+ years|17 years|17-year/)
  assert.doesNotMatch(PAGE, /\$480K|August 20, 2026/)
  assert.doesNotMatch(PAGE, /name="website"/)
})

test('cash-offer hub FAQ is 8 answers, one FAQPage, and only published figures', () => {
  const faqs = cashOfferHubFaqs()
  assert.equal(faqs.length, 8)
  const questions = faqs.map((faq) => faq.q)
  assert.deepEqual(questions, [
    'Who can I call to sell my house fast for cash in Nashville?',
    'How fast is a cash offer if I want to sell my house fast in Nashville?',
    'How is a Nashville cash offer calculated?',
    'How does a cash offer compare with listing my Nashville house?',
    'Are there fees or commissions on a cash offer?',
    'Do I have to repair the house before a cash offer?',
    'Which areas do you buy houses in?',
    'How can I tell if a Nashville cash offer is fair?',
  ])

  const who = faqs[0].a
  assert.match(who, /TREC #351484/)
  assert.match(who, /with Compass in Brentwood/)
  assert.match(who, /fair, no-obligation cash offer within 24 hours/)
  assert.match(who, /close in as little as 7 days/)
  assert.match(who, /licensed since 2008/)
  assert.match(who, /Nashville, Franklin, Brentwood, and surrounding cities/)
  assert.match(who, /Call or text 615-551-2727/)
  assert.match(who, new RegExp(`Office: Compass, ${OFFICE_ADDRESS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`))
  assert.doesNotMatch(who, /Parks|615-551-3399/)

  const fast = faqs[1].a
  assert.match(fast, /within 24 hours/)
  assert.match(fast, /as fast as 7 days/)

  const nashville = getSuburb('nashville-tn')
  assert.ok(nashville)
  const calculation = nashvilleCashOfferCalculationAnswer()
  assert.equal(faqs[2].a, calculation)
  assert.match(calculation, /70–85% of after-repair market value/)
  assert.match(calculation, new RegExp(nashville.medianPrice.replace(/[$.]/g, (ch) => `\\${ch}`)))
  assert.match(calculation, new RegExp(marketStatsSource))
  assert.match(calculation, new RegExp(formatStatsDate(suburbStatsAsOf(nashville))))
  const percents = calculation.match(/\d+(?:–\d+)?%/g) ?? []
  assert.deepEqual(Array.from(new Set(percents)), ['70–85%'])
  const dollars = calculation.match(/\$[0-9][0-9,.]*[KM]?/g) ?? []
  assert.deepEqual(Array.from(new Set(dollars)), [nashville.medianPrice])
  assert.doesNotMatch(calculation, /\$480K|August 20, 2026|August 2026/)
  assert.doesNotMatch(calculation, /Parks/)

  const compare = faqs[3].a
  assert.match(compare, /30–90 days/)
  assert.match(compare, /traditional-listing estimate side by side/)

  assert.match(faqs[4].a, /No agent commissions, no closing costs, no hidden fees/)
  assert.match(faqs[5].a, /completely as-is/)
  assert.match(faqs[6].a, /Nashville, Franklin, Brentwood/)
  assert.match(faqs[7].a, /after-repair value/)
  assert.match(faqs[7].a, /Compass/)
  assert.doesNotMatch(faqs.map((faq) => faq.a).join('\n'), /Parks|17\+ years|17 years/)

  assert.match(PAGE, /cashOfferHubFaqs\(\)/)
  assert.match(PAGE, /const schemaFaqs = \[\.\.\.hubFaqs, \.\.\.faqs\]/)
  assert.match(PAGE, /mainEntity: schemaFaqs\.map/)
  assert.equal(PAGE.match(/'@type': 'FAQPage'/g)?.length, 1)
})
