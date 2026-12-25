// /market pages were ranking on page 1 / top of page 2, but the layout
// suffix pushed every title past 90 characters and buried the city median
// after Google's cutoff. These tests pin the short absolute snippets.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  MARKET_HUB_SEARCH_DESCRIPTION,
  MARKET_HUB_SEARCH_TITLE,
  marketCitySearchDescription,
  marketCitySearchTitle,
} from './market-seo.ts'
import { getAllSuburbSlugs, suburbs } from './suburbs.ts'

const FORBIDDEN = /Parks|RE\/MAX|615-551-3399|6155513399|17\+ years|17 years|1419 Newhaven/

test('the market hub search title and description stay inside the snippet windows', () => {
  assert.equal(MARKET_HUB_SEARCH_TITLE, 'Middle Tennessee Housing Market Reports for 2026 | Compass')
  assert.equal(
    MARKET_HUB_SEARCH_DESCRIPTION,
    '2026 market reports for Franklin, Brentwood, Spring Hill, Nashville, and Middle TN. Median price, days on market, and YoY change. Joshua Fink at Compass.',
  )
  assert.ok(
    MARKET_HUB_SEARCH_TITLE.length >= 55 && MARKET_HUB_SEARCH_TITLE.length <= 60,
    `hub title is ${MARKET_HUB_SEARCH_TITLE.length}`,
  )
  assert.ok(
    MARKET_HUB_SEARCH_DESCRIPTION.length >= 145 && MARKET_HUB_SEARCH_DESCRIPTION.length <= 155,
    `hub description is ${MARKET_HUB_SEARCH_DESCRIPTION.length}`,
  )
  assert.match(MARKET_HUB_SEARCH_TITLE, /Compass/)
  assert.match(MARKET_HUB_SEARCH_DESCRIPTION, /Median price/)
  assert.match(MARKET_HUB_SEARCH_DESCRIPTION, /Compass/)
  assert.doesNotMatch(`${MARKET_HUB_SEARCH_TITLE}\n${MARKET_HUB_SEARCH_DESCRIPTION}`, FORBIDDEN)
  assert.doesNotMatch(MARKET_HUB_SEARCH_TITLE, /\| Joshua Fink \| Compass Real Estate/)
})

test('every city market title keeps the median visible in 55–60 characters', () => {
  const slugs = getAllSuburbSlugs()
  assert.equal(slugs.length, 14)

  for (const slug of slugs) {
    const suburb = suburbs[slug]
    const title = marketCitySearchTitle(suburb)
    const medianAt = title.indexOf(suburb.medianPrice)
    assert.ok(title.length >= 55 && title.length <= 60, `${slug} title is ${title.length}: ${title}`)
    assert.ok(medianAt >= 0, `${slug} title is missing ${suburb.medianPrice}: ${title}`)
    assert.ok(
      medianAt + suburb.medianPrice.length <= 60,
      `${slug} median ends at ${medianAt + suburb.medianPrice.length}: ${title}`,
    )
    assert.match(title, new RegExp(`^${suburb.displayName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} Market: Median `))
    assert.doesNotMatch(title, /\| Joshua Fink \| Compass Real Estate/)
    assert.doesNotMatch(title, FORBIDDEN)
  }
})

test('every city market description stays in 145–155 characters and cites the median', () => {
  for (const slug of getAllSuburbSlugs()) {
    const suburb = suburbs[slug]
    const description = marketCitySearchDescription(suburb)
    assert.ok(
      description.length >= 145 && description.length <= 155,
      `${slug} description is ${description.length}: ${description}`,
    )
    assert.match(description, new RegExp(suburb.medianPrice.replace(/[$,]/g, (ch) => `\\${ch}`)))
    assert.match(description, /median days on market/)
    assert.match(description, /Compass/)
    assert.match(description, /licensed since 2008/)
    assert.match(description, /615-551-2727/)
    assert.doesNotMatch(description, FORBIDDEN)
  }
})

test('market hub and city pages publish the short absolute search snippets', () => {
  const hub = readFileSync(new URL('../app/market/page.tsx', import.meta.url), 'utf8')
  const city = readFileSync(new URL('../app/market/[suburb]/page.tsx', import.meta.url), 'utf8')
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')

  assert.match(layout, /template: '%s \| Joshua Fink \| Compass Real Estate'/)
  assert.match(hub, /MARKET_HUB_SEARCH_TITLE/)
  assert.match(hub, /MARKET_HUB_SEARCH_DESCRIPTION/)
  assert.match(hub, /title: \{ absolute: MARKET_HUB_SEARCH_TITLE \}/)
  assert.match(hub, /description: MARKET_HUB_SEARCH_DESCRIPTION/)
  assert.doesNotMatch(hub, /Middle Tennessee Real Estate Market Reports — 2026/)

  assert.match(city, /marketCitySearchTitle/)
  assert.match(city, /marketCitySearchDescription/)
  assert.match(city, /title: \{ absolute: marketCitySearchTitle\(s\) \}/)
  assert.match(city, /description: marketCitySearchDescription\(s\)/)
  assert.doesNotMatch(city, /Real Estate Market Report 2026 — Median/)
  assert.doesNotMatch(city, /Honest analysis from Joshua Fink at Compass/)
})
