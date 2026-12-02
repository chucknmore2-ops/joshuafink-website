// A listing's sitemap lastmod is the date stored on that home, not the
// shared Compass sync clock. The sample is local to this file. lib/listings.ts
// is rewritten by the daily sync, so a pinned address (511 Wanda Dr carried
// 2026-03-20T14:01:35Z) disappears when that home leaves the inventory and the
// catalog lookup finds nothing.
//
// Run: npm test
//
// Module mocks need --experimental-test-module-mocks, which `npm test` does
// not pass. The first process starts one child with that flag. The child is
// the process that mocks lib/listings.ts and reads the sitemap catalog.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OWN_DATE = '2026-03-20T14:01:35.000Z'
const SHARED_SYNC_CLOCK = '2026-11-30T20:57:39.431Z'
const FIXTURE_FLAG = 'LISTING_LASTMOD_FIXTURE'

function childEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env, [FIXTURE_FLAG]: '1' }
  // A nested `node --test` that inherits this talks to the parent runner
  // instead of writing TAP to stdout.
  delete env.NODE_TEST_CONTEXT
  return env
}

const sampleListing = {
  address: '9000 Lastmod Fixture Ln',
  city: 'Nashville, TN 37210',
  price: 414500,
  beds: 4,
  baths: 2,
  sqft: 1400,
  status: 'Active',
  compassUrl: 'https://www.compass.com/homedetails/9000-Lastmod-Fixture-Ln-Nashville-TN-37210/FIXTURE_pid/',
  firstSeen: OWN_DATE,
  lastVerified: SHARED_SYNC_CLOCK,
}

if (process.env[FIXTURE_FLAG] !== '1') {
  test('listing lastmod is the home\'s own date, not the shared sync clock', () => {
    const file = fileURLToPath(import.meta.url)
    const repoRoot = join(dirname(file), '..')
    const result = spawnSync(
      process.execPath,
      [
        '--experimental-test-module-mocks',
        '--disable-warning=ExperimentalWarning',
        '--import',
        'tsx',
        '--test',
        file,
      ],
      {
        cwd: repoRoot,
        encoding: 'utf8',
        env: childEnv(),
      },
    )
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
    assert.match(result.stdout, /# tests 1\b/)
    assert.match(result.stdout, /# fail 0\b/)
    assert.match(result.stdout, /# pass 1\b/)
  })
} else {
  test('listing lastmod is the home\'s own date, not the shared sync clock', async (t) => {
    t.mock.module('./listings.ts', {
      namedExports: {
        listings: [sampleListing],
        listingsSyncedAt: SHARED_SYNC_CLOCK,
      },
    })

    const { listingDetailPath } = await import('./listing-detail.ts')
    const { getSiteUrlCatalog, listingSitemapLastModified } = await import('./site-urls.ts')

    const path = listingDetailPath(sampleListing)
    assert.equal(path, '/listings/9000-lastmod-fixture-ln-nashville')
    const entry = getSiteUrlCatalog().find((catalogEntry) => catalogEntry.path === path)
    const expected = listingSitemapLastModified(sampleListing)
    assert.ok(entry, sampleListing.address)
    assert.ok(expected, sampleListing.address)
    assert.equal(entry.lastModified?.toISOString(), expected.toISOString(), sampleListing.address)
    assert.equal(entry.lastModified?.toISOString(), OWN_DATE)
    assert.notEqual(entry.lastModified?.toISOString(), SHARED_SYNC_CLOCK)
    assert.notEqual(entry.lastModified?.toISOString(), sampleListing.lastVerified)

    assert.equal(
      listingSitemapLastModified({
        contentUpdated: 'not-a-date',
        firstSeen: OWN_DATE,
      })?.toISOString(),
      OWN_DATE,
    )
    assert.equal(listingSitemapLastModified({ firstSeen: 'nope' }), undefined)
    assert.equal(listingSitemapLastModified(undefined), undefined)
    const changedToday = '2026-10-19T15:22:59.910Z'
    assert.equal(
      listingSitemapLastModified({
        contentUpdated: changedToday,
        firstSeen: OWN_DATE,
      })?.toISOString(),
      changedToday,
    )
  })
}
