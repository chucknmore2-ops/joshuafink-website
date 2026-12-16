// The 14 featured /compare pages rank, but Google cuts off the title once
// the layout suffix is appended. These tests pin the short absolute titles
// and the parts of the page that must stay the same.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  FEATURED_COMPARE_TITLES,
  FEATURED_PAIRS,
  compareSearchTitle,
  getAllPairSlugsForBuild,
  parsePairSlug,
} from './compare.ts'
import { getSuburb } from './suburbs.ts'

const TAILS = [': Prices, Schools, Commute', ': Prices & Schools', ': Prices, Schools']

test('the featured set is 14 city-vs-city pages with a short title each', () => {
  assert.equal(FEATURED_PAIRS.length, 14)
  assert.deepEqual(
    Object.keys(FEATURED_COMPARE_TITLES).sort(),
    FEATURED_PAIRS.map(([a, b]) => `${a}-vs-${b}`).sort(),
  )

  for (const [aSlug, bSlug] of FEATURED_PAIRS) {
    const slug = `${aSlug}-vs-${bSlug}`
    const a = getSuburb(aSlug)
    const b = getSuburb(bSlug)
    assert.ok(a && b, slug)
    const title = compareSearchTitle(a, b)
    assert.equal(title, FEATURED_COMPARE_TITLES[slug])
    assert.ok(title)
    const head = `${a.name} vs ${b.name} TN (2026)`
    assert.ok(title.startsWith(head), title)
    assert.ok(TAILS.includes(title.slice(head.length)), `${slug} tail`)
    assert.ok(title.length <= 60, `${slug} is ${title.length}: ${title}`)
    assert.equal(title.length, FEATURED_COMPARE_TITLES[slug].length)
    assert.doesNotMatch(title, /\| Joshua Fink \| Compass Real Estate/)
    assert.doesNotMatch(title, /Parks|615-551-3399|6155513399|17\+ years|17 years/)

    const reversed = compareSearchTitle(b, a)
    const tail = title.slice(head.length)
    assert.equal(reversed, `${b.name} vs ${a.name} TN (2026)${tail}`)
    assert.ok(reversed)
    assert.ok(reversed.length <= 60, `${slug} reverse is ${reversed.length}`)
    assert.ok(reversed.startsWith(`${b.name} vs ${a.name}`))
  }
})

test('only the 14 featured comparisons get a replacement title', () => {
  const featured = new Set(FEATURED_PAIRS.flatMap(([a, b]) => [`${a}-vs-${b}`, `${b}-vs-${a}`]))
  const others = getAllPairSlugsForBuild().filter((slug) => !featured.has(slug))
  assert.ok(others.length > 0, 'long-tail pairs still exist and must keep their titles')
  for (const slug of others) {
    const pair = parsePairSlug(slug)
    assert.ok(pair, slug)
    assert.equal(compareSearchTitle(pair.a, pair.b), null, slug)
  }

  const laVergne = getSuburb('la-vergne-tn')
  const franklin = getSuburb('franklin-tn')
  assert.ok(laVergne && franklin)
  assert.equal(compareSearchTitle(laVergne, franklin), null)
})

test('featured metadata is absolute and the description, H1, and schema stay put', () => {
  const page = readFileSync(new URL('../app/compare/[pair]/page.tsx', import.meta.url), 'utf8')
  const hub = readFileSync(new URL('../app/compare/page.tsx', import.meta.url), 'utf8')
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')

  assert.match(layout, /template: '%s \| Joshua Fink \| Compass Real Estate'/)
  assert.match(page, /const searchTitle = compareSearchTitle\(a, b\)/)
  assert.equal(page.match(/\{ absolute: searchTitle \}/g)?.length, 2)
  assert.doesNotMatch(page, /twitter:\s*\{/)
  assert.match(
    page,
    /description: `\$\{a\.name\} vs \$\{b\.name\}: median \$\{a\.medianPrice\} vs \$\{b\.medianPrice\}, \$\{a\.avgDaysOnMarket\} vs \$\{b\.avgDaysOnMarket\} days on market\. Schools, commute, lifestyle, and which suburb is right for you\. Honest comparison from Joshua Fink at Compass\.`/,
  )
  assert.match(
    page,
    /description: `Side-by-side: price, schools, commute, market speed\. Which Middle TN suburb is right for you\?`/,
  )
  assert.match(page, /\$\{a\.displayName\} vs \$\{b\.displayName\} — Which Is Better in 2026\?/)
  assert.match(page, /\$\{a\.displayName\} vs \$\{b\.displayName\} — 2026 Comparison/)
  assert.match(
    page,
    /headline: `\$\{a\.displayName\} vs \$\{b\.displayName\} — Which Middle Tennessee Suburb Is Right for You in 2026\?`/,
  )
  assert.match(page, /\{a\.displayName\}\{' '\}\s*\n\s*<span style=\{\{ color: '#C41E3A' \}\}>vs<\/span>/)
  assert.match(hub, /title: 'Middle Tennessee Suburb Comparisons — Which Is Right for You\?'/)
  assert.doesNotMatch(hub, /compareSearchTitle|FEATURED_COMPARE_TITLES/)
})
