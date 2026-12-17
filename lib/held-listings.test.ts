// Private exclusives must not be written to the site or announced anywhere.
//
// Run: npm test

import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import test from 'node:test'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { findListingByAddress, planJustListedPosts } from '../app/api/cron/gbp-post/just-listed.ts'
import { queueBufferImagePost } from './buffer-publish.ts'
import { publishLinkedInListingPost } from './linkedin-publish.ts'
import {
  addressIsHeld as autoposterAddressIsHeld,
  holdListUrl,
  omitHeldListings,
  parseHeldNeedles as autoposterNeedles,
} from '../services/autoposter/src/held-listings.ts'
import { detectListingEvents as detectAlertEvents } from './listing-alerts.ts'
import { assignListingDetailSlugs, listingDetailPath } from './listing-detail.ts'
import { detectListingEvents } from './listing-events.ts'
import { planAutomaticListingVideos } from './listing-video.ts'
import { listings as rawListings, type Listing } from './listings.ts'
import { heroSlides } from './hero-slides.ts'
import {
  HOLD_ALL,
  addressIsHeld,
  excludeHeldListings,
  heldListingsCandidates,
  needlesFromHoldText,
  parseHeldNeedles,
  readHeldListingsText,
} from './held-listings.ts'
import { isPromotable, pickWeeklyPromotable } from './promotable-listings.ts'
import { listings as publicListings, soldListings as publicSold } from './public-listings.ts'
import { soldListings as rawSold } from './sold-listings.ts'
import { getSiteUrlCatalog } from './site-urls.ts'
import { publishedSoldListings } from './sold-proof.ts'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..')
const HOLD_TEXT = readFileSync(join(repoRoot, 'config/held-listings.txt'), 'utf8')

const SAMPLE = `# comment
1419 Newhaven

# too short to be a street
Dr
12
`

function home(over: Partial<Listing> = {}): Listing {
  return {
    address: '10 Public Road',
    city: 'Nolensville, TN 37135',
    price: 875000,
    beds: 4,
    baths: 3,
    sqft: 2400,
    status: 'Active',
    compassUrl: 'https://www.compass.com/homedetails/10-Public-Road/PUBLIC_pid/',
    imageUrl: 'https://www.compass.com/m/public/2048x1536.webp',
    ...over,
  }
}

const heldHome = home({
  address: '1419 Newhaven Drive',
  compassUrl: 'https://www.compass.com/homedetails/1419-Newhaven-Drive/HELD_pid/',
  imageUrl: 'https://www.compass.com/m/held/2048x1536.webp',
})

test('the hold file names 1419 Newhaven and says how to release it', () => {
  const needles = parseHeldNeedles(HOLD_TEXT)
  assert.deepEqual(needles, ['1419 Newhaven'])
  assert.match(HOLD_TEXT, /delete its line/i)
  assert.equal(addressIsHeld('1419 Newhaven'), true)
  assert.equal(addressIsHeld('1419 NEWHAVEN DR'), true)
  assert.equal(addressIsHeld('1419  Newhaven Drive, Nolensville'), true)
  assert.equal(addressIsHeld('1419-newhaven-drive'), true)
  assert.equal(addressIsHeld('14190 Newhaven Drive'), false)
  assert.equal(addressIsHeld('10 Public Road'), false)
  assert.equal(addressIsHeld(''), false)
})

test('a missing hold list holds every address', () => {
  assert.equal(needlesFromHoldText(null), HOLD_ALL)
  assert.deepEqual(needlesFromHoldText(''), [])
  assert.equal(readHeldListingsText(['/no/such/held-listings.txt']), null)
  assert.equal(addressIsHeld('10 Public Road', HOLD_ALL), true)
  assert.equal(addressIsHeld('1419 Newhaven Drive', HOLD_ALL), true)
  assert.equal(addressIsHeld('', HOLD_ALL), true)
  assert.deepEqual(excludeHeldListings([heldHome, home()], HOLD_ALL), [])
})

test('the serverless bundle reads the hold list from the working directory', () => {
  assert.equal(heldListingsCandidates()[0], join(process.cwd(), 'config', 'held-listings.txt'))
  const src = readFileSync(join(repoRoot, 'lib/held-listings.mjs'), 'utf8')
  assert.match(src, /path\.join\(process\.cwd\(\), 'config', 'held-listings\.txt'\)/)
  assert.match(src, /needlesFromHoldText/)
  const config = readFileSync(join(repoRoot, 'next.config.mjs'), 'utf8')
  assert.match(config, /outputFileTracingIncludes/)
  assert.match(config, /\*\*\/\*/)
  assert.match(config, /config\/held-listings\.txt/)

  const dir = mkdtempSync(join(tmpdir(), 'held-cwd-'))
  try {
    mkdirSync(join(dir, 'config'))
    writeFileSync(join(dir, 'config', 'held-listings.txt'), '10 Public Road\n')
    const result = spawnSync(
      process.execPath,
      [
        '--input-type=module',
        '-e',
        `
          import { addressIsHeld } from ${JSON.stringify(join(repoRoot, 'lib/held-listings.mjs'))}
          const heldPublic = addressIsHeld('10 Public Road')
          const heldNewhaven = addressIsHeld('1419 Newhaven Drive')
          if (!heldPublic || heldNewhaven) {
            console.error(JSON.stringify({ heldPublic, heldNewhaven }))
            process.exit(2)
          }
        `,
      ],
      { cwd: dir, encoding: 'utf8' },
    )
    assert.equal(result.status, 0, `${result.stdout}\n${result.stderr}`)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})

test('comment lines and needles that are not a street address are ignored', () => {
  assert.deepEqual(parseHeldNeedles(SAMPLE), ['1419 Newhaven'])
  const needles = parseHeldNeedles(SAMPLE)
  assert.equal(addressIsHeld('1419 Newhaven Ct', needles), true)
  assert.equal(addressIsHeld('12 Oak Street', needles), false)
})

test('1419 Newhaven is not in the synced listing files', () => {
  for (const listing of [...rawListings, ...rawSold]) {
    assert.equal(addressIsHeld(listing.address), false, listing.address)
  }
  assert.equal(publicListings.length, rawListings.length)
  assert.equal(publicSold.length, rawSold.length)
  const catalog = getSiteUrlCatalog().map((entry) => entry.path).join('\n')
  assert.equal(/newhaven/i.test(catalog), false)
  for (const slide of heroSlides) {
    assert.equal(addressIsHeld(slide.address), false, slide.address)
  }
})

test('a held address is omitted from public detail pages', () => {
  const map = assignListingDetailSlugs(excludeHeldListings([heldHome, home()]), [])
  assert.equal(map.size, 1)
  assert.equal(listingDetailPath(heldHome), null)
  assert.equal(excludeHeldListings([heldHome, home()]).map((listing) => listing.address).join(','), '10 Public Road')
})

test('social, GBP, email, and video selectors skip a held Active home', () => {
  assert.equal(isPromotable(heldHome), false)
  assert.equal(isPromotable(home()), true)
  assert.equal(pickWeeklyPromotable(0, new Date('2026-12-17T15:00:00.000Z'), [heldHome]), null)
  assert.equal(pickWeeklyPromotable(0, new Date('2026-12-17T15:00:00.000Z'), [heldHome, home()])?.address, '10 Public Road')

  const plan = planJustListedPosts([heldHome, home()])
  assert.deepEqual(plan.eligible.map((draft) => draft.address), ['10 Public Road'])
  assert.equal(findListingByAddress('1419 Newhaven', [heldHome, home()]), null)
  assert.equal(findListingByAddress('10 Public Road', [heldHome, home()])?.address, '10 Public Road')

  const heldSnap = {
    address: heldHome.address,
    city: heldHome.city,
    price: heldHome.price,
    status: 'Active',
    compassUrl: heldHome.compassUrl,
    seenAt: '2026-12-17T00:00:00.000Z',
    generation: 1,
  }
  const publicSnap = { ...heldSnap, address: '10 Public Road', compassUrl: home().compassUrl }
  assert.deepEqual(detectListingEvents([], [heldSnap]), [])
  assert.equal(detectListingEvents([], [publicSnap]).length, 1)

  const alerts = detectAlertEvents(
    [{ compassUrl: 'https://www.compass.com/old', price: 1 }],
    [{
      address: heldHome.address,
      city: heldHome.city,
      price: heldHome.price,
      status: 'Active',
      path: '/listings/1419-newhaven-drive-nolensville',
      compassUrl: heldHome.compassUrl,
    }],
  )
  assert.equal(alerts.baseline, false)
  assert.deepEqual(alerts.events, [])

  assert.deepEqual(planAutomaticListingVideos([heldHome, home()]).map((listing) => listing.address), ['10 Public Road'])
  assert.deepEqual(
    publishedSoldListings([home({ status: 'Sold', address: '1419 Newhaven Drive' }), home({ status: 'Sold' })]).map(
      (listing) => listing.address,
    ),
    ['10 Public Road'],
  )
})

test('Buffer and LinkedIn refuse to send copy that names a held home', async () => {
  const buffer = await queueBufferImagePost(
    {
      apiKey: 'key',
      channelId: 'chan',
      text: 'Just listed: 1419 Newhaven Drive',
      imageUrl: 'https://www.joshuafink.com/ig-photo/x.jpg',
    },
    async () => {
      throw new Error('network')
    },
  )
  assert.equal(buffer.ok, false)
  if (!buffer.ok) assert.equal(buffer.error, 'held listing')

  const linkedin = await publishLinkedInListingPost(
    {
      accessToken: 'token',
      authorUrn: 'urn:li:person:1',
      text: 'A home at 1419-newhaven-drive',
      title: 'Home',
      description: 'Middle Tennessee',
      articleUrl: 'https://www.joshuafink.com/listings/1419-newhaven-drive-nolensville',
    },
    async () => {
      throw new Error('network')
    },
  )
  assert.equal(linkedin.ok, false)
  if (!linkedin.ok) assert.equal(linkedin.error, 'held listing')
})

test('the Railway autoposter uses the same hold rules and fails closed without the file URL', () => {
  assert.deepEqual(autoposterNeedles(SAMPLE), parseHeldNeedles(SAMPLE))
  assert.equal(autoposterAddressIsHeld('1419 Newhaven Drive', ['1419 Newhaven']), true)
  assert.deepEqual(
    omitHeldListings([heldHome, home()], ['1419 Newhaven']).map((listing) => listing.address),
    ['10 Public Road'],
  )
  assert.equal(
    holdListUrl('https://raw.githubusercontent.com/chucknmore2-ops/joshuafink-website/main/lib/listings.ts'),
    'https://raw.githubusercontent.com/chucknmore2-ops/joshuafink-website/main/config/held-listings.txt',
  )
  assert.throws(() => holdListUrl('https://example.com/listings.json'))
})

test('the manual GBP script matches the same addresses', () => {
  const result = spawnSync('python3', ['scripts/held_listings.py'], {
    cwd: repoRoot,
    input: JSON.stringify({
      text: SAMPLE,
      addresses: ['1419 Newhaven Drive', '10 Public Road', '1419  Newhaven Ct', '1419-newhaven-drive'],
    }),
    encoding: 'utf8',
  })
  assert.equal(result.status, 0, result.stderr)
  assert.deepEqual(JSON.parse(result.stdout), {
    needles: ['1419 Newhaven'],
    held: [true, false, true, true],
  })
})

test('every publish and post path calls the hold list', () => {
  const expects: Array<[string, RegExp]> = [
    ['scripts/fetch-images.mjs', /excludeHeldListings/],
    ['scripts/fetch-sold.mjs', /excludeHeldListings/],
    ['scripts/record-removed-listings.mjs', /excludeHeldListings/],
    ['lib/public-listings.ts', /excludeHeldListings/],
    ['lib/listing-detail.ts', /public-listings/],
    ['lib/promotable-listings.ts', /addressIsHeld/],
    ['lib/listing-events.ts', /addressIsHeld/],
    ['lib/listing-alerts.ts', /addressIsHeld/],
    ['lib/listing-video.ts', /addressIsHeld/],
    ['lib/sold-proof.ts', /excludeHeldListings/],
    ['lib/hero-slides.ts', /addressIsHeld/],
    ['app/page.tsx', /public-listings/],
    ['app/listings/page.tsx', /public-listings/],
    ['app/listings/[slug]/page.tsx', /public-listings/],
    ['app/buy/[suburb]/page.tsx', /public-listings/],
    ['app/neighborhoods/[slug]/page.tsx', /public-listings/],
    ['app/admin/page.tsx', /public-listings/],
    ['app/api/cron/gbp-post/just-listed.ts', /addressIsHeld/],
    ['app/api/cron/gbp-post/route.ts', /excludeHeldListings/],
    ['app/api/cron/gbp-post/route.ts', /addressIsHeld/],
    ['app/api/cron/linkedin-post/route.ts', /addressIsHeld/],
    ['app/api/cron/listing-events/route.ts', /public-listings/],
    ['app/api/cron/listing-alerts/route.ts', /addressIsHeld/],
    ['app/api/cron/instagram-post/route.ts', /pickWeeklyPromotable/],
    ['scripts/listing-video.ts', /addressIsHeld/],
    ['scripts/post-custom-listing-video.ts', /addressIsHeld/],
    ['scripts/gbp_post.py', /text_is_held/],
    ['services/autoposter/src/listings.ts', /omitHeldListings/],
    ['lib/buffer-publish.ts', /held listing/],
    ['lib/linkedin-publish.ts', /held listing/],
    ['app/api/linkedin/post/route.ts', /addressIsHeld/],
  ]
  for (const [file, pattern] of expects) {
    const src = readFileSync(join(repoRoot, file), 'utf8')
    assert.match(src, pattern, file)
  }

  const fetchImages = readFileSync(join(repoRoot, 'scripts/fetch-images.mjs'), 'utf8')
  const drop = fetchImages.indexOf('excludeHeldListings(listings)')
  const write = fetchImages.indexOf('writeFileSync(LISTINGS_FILE')
  assert.ok(drop > 0 && write > drop, 'sync must drop held listings before writing lib/listings.ts')

  const fetchSold = readFileSync(join(repoRoot, 'scripts/fetch-sold.mjs'), 'utf8')
  const soldDrop = fetchSold.indexOf('excludeHeldListings(')
  const soldWrite = fetchSold.indexOf('writeFileSync(SOLD_FILE')
  assert.ok(soldDrop > 0 && soldWrite > soldDrop, 'sold sync must drop held listings before writing')
})
