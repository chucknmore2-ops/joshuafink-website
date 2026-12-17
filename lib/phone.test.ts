import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { getCashOfferCity } from './cash-offer-cities.ts'
import {
  CASH_OFFER_PHONE,
  SITE_PHONE,
  SITE_PHONE_DISPLAY,
  rewriteCashOfferProse,
} from './phone.ts'

const CASH_OFFER_FILES = [
  'app/cash-offer/page.tsx',
  'app/cash-offer/[city]/page.tsx',
  'app/cash-offer/CashOfferForm.tsx',
  'app/cash-offer/opengraph-image.tsx',
  'app/cash-offer/[city]/opengraph-image.tsx',
  'lib/cash-offer-hub.ts',
]

test('CASH_OFFER_PHONE defaults to 615-551-2727', () => {
  assert.equal(CASH_OFFER_PHONE, SITE_PHONE)
  assert.equal(CASH_OFFER_PHONE.display, '615-551-2727')
  assert.equal(CASH_OFFER_PHONE.display, SITE_PHONE_DISPLAY)
  assert.equal(CASH_OFFER_PHONE.dial, '6155512727')
  assert.equal(CASH_OFFER_PHONE.href, 'tel:6155512727')
  assert.equal(CASH_OFFER_PHONE.schema, '+1-615-551-2727')
  assert.equal(CASH_OFFER_PHONE.display.includes('3399'), false)
  assert.equal(CASH_OFFER_PHONE.dial.includes('3399'), false)
})

test('cash-offer pages read CASH_OFFER_PHONE and do not hardcode the dial link', () => {
  for (const file of CASH_OFFER_FILES) {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.match(src, /CASH_OFFER_PHONE/, file)
    assert.equal(src.includes('615-551-2727'), false, file)
    assert.equal(src.includes('6155512727'), false, file)
    assert.equal(src.includes('3399'), false, file)
  }
})

test('city prose keeps 615-551-2727 until CASH_OFFER_PHONE changes', () => {
  const city = getCashOfferCity('nashville-tn')
  assert.ok(city)
  const original = JSON.stringify(city)
  assert.match(original, /615-551-2727/)
  assert.equal(original.includes('3399'), false)
  assert.equal(rewriteCashOfferProse(city), city)

  const swapped = rewriteCashOfferProse(city, '615-555-0100')
  const next = JSON.stringify(swapped)
  assert.match(next, /615-555-0100/)
  assert.equal(next.includes('615-551-2727'), false)
  assert.match(JSON.stringify(city), /615-551-2727/)
  assert.match(
    readFileSync(new URL('./cash-offer-cities.ts', import.meta.url), 'utf8'),
    /rewriteCashOfferProse\(/,
  )
})
