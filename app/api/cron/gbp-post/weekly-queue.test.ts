// Date-pinned Tuesday GBP posts for /api/cron/gbp-post. These tests never
// call Google. Run: npm test

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { blogPosts, isBlogPostLive } from '../../../../lib/blog.ts'
import { marketUpdateSlug } from '../../../../lib/market-snapshot.ts'
import { validateGbpLocalPost } from './cta.ts'
import {
  GBP_WEEKLY_APPROVED_COPY,
  GBP_WEEKLY_CLOSING_PROOF,
  GBP_WEEKLY_PINNED_DATES,
  december2026MarketUpdateCopy,
  gbpPublishSummary,
  pinnedWeeklyGbpPost,
  resolveLiveMarketUpdate,
  weeklyClosingProofIsOnFile,
} from './weekly-queue.ts'

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '../../../..')

/** 14:00 UTC on that Chicago Tuesday — the social-autopost GBP fire. */
function tuesdayFire(isoDate: string): Date {
  return new Date(`${isoDate}T14:00:00.000Z`)
}

function assertBrandSafe(text: string) {
  assert.doesNotMatch(text, /615-551-3399|6155513399/)
  assert.doesNotMatch(text, /1419 Newhaven/i)
  assert.doesNotMatch(text, /\bParks\b/)
  assert.doesNotMatch(text, /RE\/MAX/)
  assert.match(text, /Compass/)
}

test('the four approved Tuesdays are pinned and other dates use the rotator', () => {
  assert.deepEqual([...GBP_WEEKLY_PINNED_DATES], [
    '2026-12-29',
    '2027-01-05',
    '2027-01-12',
    '2027-01-19',
  ])

  for (const day of [
    '2026-12-22',
    '2026-12-25',
    '2026-12-30',
    '2027-01-06',
    '2027-01-13',
    '2027-01-20',
    '2027-01-26',
  ]) {
    assert.equal(
      pinnedWeeklyGbpPost(tuesdayFire(day)),
      null,
      `${day} should fall back to the weekly rotator`,
    )
  }
})

test('Tue Dec 29, 2026 publishes the free 2027 home valuation post', () => {
  const post = pinnedWeeklyGbpPost(tuesdayFire('2026-12-29'))
  assert.ok(post)
  assert.equal(post.pinnedDate, '2026-12-29')
  assert.equal(post.approvedCopy, GBP_WEEKLY_APPROVED_COPY['2026-12-29'])
  assert.equal(post.summary, gbpPublishSummary(post.approvedCopy))
  assert.match(post.summary, /free, no-obligation home valuation/)
  assert.match(post.summary, /licensed since 2008/)
  assert.match(post.summary, /selling in 2027/)
  assert.equal(post.cta.actionType, 'LEARN_MORE')
  assert.ok('url' in post.cta)
  assert.match(post.cta.url, /^https:\/\/www\.joshuafink\.com\/sell\?/)
  assert.equal(post.kind, 'tip')
  assert.equal(post.refKey, 'weekly-2026-12-29-valuation')
  assertBrandSafe(post.approvedCopy)
  assertBrandSafe(post.summary)
  assert.deepEqual(validateGbpLocalPost(post), { ok: true })
})

test('Tue Jan 5, 2027 publishes the cash offer vs listing post', () => {
  const post = pinnedWeeklyGbpPost(tuesdayFire('2027-01-05'))
  assert.ok(post)
  assert.equal(post.pinnedDate, '2027-01-05')
  assert.equal(post.approvedCopy, GBP_WEEKLY_APPROVED_COPY['2027-01-05'])
  assert.match(post.summary, /cash offer next to a traditional listing/)
  assert.match(post.summary, /Nashville, Franklin, Brentwood, Spring Hill, Hendersonville, Gallatin/)
  assert.equal(post.cta.actionType, 'LEARN_MORE')
  assert.ok('url' in post.cta)
  assert.match(post.cta.url, /^https:\/\/www\.joshuafink\.com\/cash-offer\?/)
  assert.equal(post.refKey, 'weekly-2027-01-05-cash-offer')
  assertBrandSafe(post.approvedCopy)
  assert.deepEqual(validateGbpLocalPost(post), { ok: true })
})

test('Tue Jan 12, 2027 publishes recent Tennessee closings, street and city only', () => {
  const post = pinnedWeeklyGbpPost(tuesdayFire('2027-01-12'))
  assert.ok(post)
  assert.equal(post.pinnedDate, '2027-01-12')
  assert.equal(post.approvedCopy, GBP_WEEKLY_APPROVED_COPY['2027-01-12'])
  for (const row of GBP_WEEKLY_CLOSING_PROOF) {
    assert.match(post.summary, new RegExp(`${row.street}, ${row.city}`))
  }
  assert.equal(weeklyClosingProofIsOnFile(), true)
  assert.doesNotMatch(post.summary, /\b\d{2,5}\s+(Overlook|Linn Cove|N Berwick|New Bristol)/)
  assert.equal(post.cta.actionType, 'LEARN_MORE')
  assert.ok('url' in post.cta)
  assert.match(post.cta.url, /^https:\/\/www\.joshuafink\.com\/sold\?/)
  assert.equal(post.kind, 'sold')
  assert.equal(post.refKey, 'weekly-2027-01-12-closings')
  assertBrandSafe(post.approvedCopy)
  assert.deepEqual(validateGbpLocalPost(post), { ok: true })
})

test('Tue Jan 19, 2027 uses the December 2026 market update when that post is live', () => {
  const decemberSlug = marketUpdateSlug('2026-12')
  const posts = [
    {
      slug: decemberSlug,
      date: 'January 8, 2027',
    },
    {
      slug: marketUpdateSlug('2026-11'),
      date: 'December 7, 2026',
    },
  ]
  const now = tuesdayFire('2027-01-19')
  const target = resolveLiveMarketUpdate(now, posts)
  assert.ok(target)
  assert.equal(target.slug, decemberSlug)
  assert.equal(target.label, 'December 2026')
  assert.equal(target.url, `https://www.joshuafink.com/blog/${decemberSlug}`)

  const post = pinnedWeeklyGbpPost(now, posts)
  assert.ok(post)
  assert.equal(post.approvedCopy, december2026MarketUpdateCopy())
  assert.match(post.summary, /December 2026 Middle Tennessee market update is live/)
  assert.match(post.summary, /joshuafink.com\/review/)
  assert.equal(post.cta.actionType, 'LEARN_MORE')
  assert.ok('url' in post.cta)
  assert.match(
    post.cta.url,
    new RegExp(`^https://www\\.joshuafink\\.com/blog/${decemberSlug}\\?`),
  )
  assert.equal(post.kind, 'market-update')
  assertBrandSafe(post.approvedCopy)
  assert.deepEqual(validateGbpLocalPost(post), { ok: true })
})

test('Tue Jan 19, 2027 falls back when December 2026 is missing or not yet live', () => {
  const now = tuesdayFire('2027-01-19')
  const novemberSlug = marketUpdateSlug('2026-11')
  const missingDecember = resolveLiveMarketUpdate(now, [
    { slug: novemberSlug, date: 'December 7, 2026' },
    { slug: marketUpdateSlug('2026-10'), date: 'November 5, 2026' },
  ])
  assert.ok(missingDecember)
  assert.equal(missingDecember.slug, novemberSlug)
  assert.equal(missingDecember.label, 'November 2026')

  const futureDecember = resolveLiveMarketUpdate(now, [
    { slug: marketUpdateSlug('2026-12'), date: 'January 20, 2027' },
    { slug: novemberSlug, date: 'December 7, 2026' },
  ])
  assert.ok(futureDecember)
  assert.equal(futureDecember.slug, novemberSlug)
  assert.equal(futureDecember.label, 'November 2026')

  const post = pinnedWeeklyGbpPost(now, [
    { slug: novemberSlug, date: 'December 7, 2026' },
  ])
  assert.ok(post)
  assert.match(post.summary, /November 2026 Middle Tennessee market update is live/)
  assert.doesNotMatch(post.summary, /December 2026/)
  assert.ok('url' in post.cta)
  assert.match(post.cta.url, new RegExp(`/blog/${novemberSlug}`))
  assert.deepEqual(validateGbpLocalPost(post), { ok: true })
})

test('Tue Jan 19, 2027 falls back to the latest live market update and never 404s', () => {
  const now = tuesdayFire('2027-01-19')
  const liveDecember = blogPosts.find(
    (post) =>
      post.slug === marketUpdateSlug('2026-12') && isBlogPostLive(post, now),
  )
  const target = resolveLiveMarketUpdate(now)
  assert.ok(target)
  if (liveDecember) {
    assert.equal(target.slug, liveDecember.slug)
    assert.equal(target.label, 'December 2026')
  } else {
    assert.notEqual(target.slug, marketUpdateSlug('2026-12'))
    const live = blogPosts.find((post) => post.slug === target.slug)
    assert.ok(live)
    assert.equal(isBlogPostLive(live, now), true)
  }

  const post = pinnedWeeklyGbpPost(now)
  assert.ok(post)
  assert.match(post.summary, new RegExp(`${target.label} Middle Tennessee market update is live`))
  assert.doesNotMatch(post.summary, /https?:\/\//)
  assert.ok('url' in post.cta)
  assert.match(post.cta.url, new RegExp(`/blog/${target.slug}`))
  const linked = blogPosts.find((entry) => entry.slug === target.slug)
  assert.ok(linked)
  assert.equal(isBlogPostLive(linked, now), true)
  assert.deepEqual(validateGbpLocalPost(post), { ok: true })
})

test('published summaries drop the listing phone and raw URLs Google rejects', () => {
  const valuation = gbpPublishSummary(GBP_WEEKLY_APPROVED_COPY['2026-12-29'])
  assert.doesNotMatch(valuation, /615[-.\s]?551[-.\s]?2727/)
  assert.match(GBP_WEEKLY_APPROVED_COPY['2026-12-29'], /615-551-2727/)

  const review = gbpPublishSummary(december2026MarketUpdateCopy())
  assert.doesNotMatch(review, /https?:\/\//)
  assert.match(review, /www\.joshuafink\.com\/review/)
})

test('the weekly route still fires one Tuesday gbp-post and prefers the date pin', () => {
  const route = readFileSync(join(repoRoot, 'app/api/cron/gbp-post/route.ts'), 'utf8')
  assert.match(route, /pinnedWeeklyGbpPost\(\) \?\? pickPost\(week\)/)
  assert.match(route, /: 'gbp-post'/)

  const workflow = readFileSync(join(repoRoot, '.github/workflows/social-autopost.yml'), 'utf8')
  const tuesdaySchedules = workflow.match(/- cron: '0 14 \* \* 2'/g) ?? []
  assert.equal(tuesdaySchedules.length, 1)
  assert.match(workflow, /ENDPOINT="gbp-post"/)
  assert.doesNotMatch(workflow, /weekly-queue/)
})
