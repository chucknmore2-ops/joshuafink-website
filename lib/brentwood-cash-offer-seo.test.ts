import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { closings } from './closings-data.ts'
import { getCashOfferCity, cashOfferSeo } from './cash-offer-cities.ts'
import { brentwoodCashOfferClosings } from './brentwood-neighborhood-sales.ts'
import { closingStreetName } from './brentwood-neighborhood-sales.ts'

const FORBIDDEN = /Parks|615-551-3399|6155513399|17\+ years|17 years|1419 Newhaven|Newhaven/i

test('Brentwood cash-offer closings are Tennessee Brentwood rows, street and city only', () => {
  const rows = closings.filter(
    (row) => row.city === 'Brentwood' && row.state === 'TN' && row.status === 'Closed',
  )
  const sales = brentwoodCashOfferClosings()
  assert.equal(rows.length, 20)
  assert.equal(sales.length, rows.length)
  assert.ok(sales.every((sale) => sale.city === 'Brentwood'))
  assert.deepEqual(
    sales.map((sale) => sale.label),
    sales.map((sale) => `${sale.street}, Brentwood`),
  )

  const blob = sales.map((sale) => sale.label).join('\n')
  assert.doesNotMatch(blob, /\$/)
  assert.doesNotMatch(blob, FORBIDDEN)
  for (const sale of sales) {
    assert.equal(/^\d/.test(sale.street), false, sale.street)
    assert.equal(sale.label.includes(sale.street), true)
  }
  for (const row of rows) {
    const house = row.address.match(/^(\d+)\b/)
    assert.ok(house, row.address)
    assert.doesNotMatch(blob, new RegExp(`\\b${house[1]}\\b`), row.address)
    assert.equal(blob.includes(row.address), false, row.address)
    assert.equal(blob.includes(String(row.soldPrice)), false, String(row.soldPrice))
    assert.equal(closingStreetName(row.address).length > 0, true)
  }

  const held = {
    ...rows[0],
    address: '1419 Newhaven Drive',
  }
  assert.equal(brentwoodCashOfferClosings([held]).length, 0)

  const outside = closings.filter((row) => row.city !== 'Brentwood' || row.state !== 'TN')
  for (const row of outside) {
    assert.equal(brentwoodCashOfferClosings([row]).length, 0, row.address)
  }
})

test('Brentwood cash-offer page has seller FAQ, target phrases, and one FAQPage', () => {
  const city = getCashOfferCity('brentwood-tn')
  assert.ok(city)
  const seo = cashOfferSeo(city)
  assert.equal(seo.title, 'Sell My House Brentwood TN | Cash or Listing')
  assert.ok(seo.title.length <= 60)
  assert.ok(seo.description.length <= 155)
  assert.equal(city.headline?.lead, 'Sell My House')
  assert.equal(city.headline?.accent, 'in Brentwood, TN.')
  assert.equal(city.localHeading, 'We Buy Houses in Brentwood, TN')
  assert.equal(city.faqHeading, 'Sell my house in Brentwood, TN')
  assert.equal(city.contentUpdated, '2026-12-30')

  const faqs = city.sellerFaqs ?? []
  assert.equal(faqs.length, 6)
  const existing = new Set(city.faqs.map((faq) => faq.q))
  for (const faq of faqs) {
    assert.equal(existing.has(faq.q), false, faq.q)
  }
  const questions = faqs.map((faq) => faq.q).join('\n')
  assert.match(questions, /How fast can I sell my house in Brentwood/)
  assert.match(questions, /Do I need repairs/)
  assert.match(questions, /cash offer or list/)
  assert.match(questions, /fees/)
  assert.match(questions, /Which Brentwood areas/)
  assert.match(questions, /cash home buyers in Brentwood/)

  const copy = [
    city.intro,
    city.localAngle,
    city.localHeading ?? '',
    city.faqHeading ?? '',
    ...faqs.map((faq) => `${faq.q} ${faq.a}`),
  ].join('\n')
  assert.match(copy, /sell your house in Brentwood/i)
  assert.match(copy, /cash home buyers in Brentwood, TN/i)
  assert.match(copy, /we buy houses in Brentwood, TN/i)
  assert.match(copy, /sell your home in Brentwood, TN/i)
  assert.match(copy, /Governors Club/)
  assert.doesNotMatch(copy, FORBIDDEN)
  assert.doesNotMatch(JSON.stringify(city), FORBIDDEN)

  const page = readFileSync(new URL('../app/cash-offer/[city]/page.tsx', import.meta.url), 'utf8')
  const proof = readFileSync(new URL('../components/BrentwoodClosingsProof.tsx', import.meta.url), 'utf8')
  assert.equal(page.match(/'@type': 'FAQPage'/g)?.length, 1)
  assert.match(page, /sellerFaqs/)
  assert.match(page, /slug === 'brentwood-tn' \? <BrentwoodClosingsProof \/> : null/)
  assert.match(proof, /brentwoodCashOfferClosings/)
  assert.match(proof, /street and the city/)
  assert.doesNotMatch(proof, /soldPrice|formatSoldPrice/)
  assert.doesNotMatch(proof, FORBIDDEN)
  assert.match(proof, /cityClosingProof\('Brentwood'\)/)
})
