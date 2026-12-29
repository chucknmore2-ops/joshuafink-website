// Date-pinned Tuesday Google Business posts for the weekly /api/cron/gbp-post
// rotator. The GitHub Actions job still fires once (Tue 14:00 UTC). On the
// four America/Chicago Tuesdays below, that single run publishes the approved
// copy instead of the ISO-week rotator. Every other date returns null and the
// route falls through to pickPost().
//
// Google rejects a local post whose summary contains the business phone or a
// raw http(s) URL. Approved copy keeps those details; gbpPublishSummary()
// strips the phone (it already lives on the listing) and drops the URL scheme
// so the same sentences can publish. The LEARN_MORE button carries the link.

import { blogChicagoIsoDate, blogDateToIso, blogPosts, isBlogPostLive } from '@/lib/blog'
import { closings } from '@/lib/closings-data'
import { addressIsHeld } from '@/lib/held-listings'
import { marketUpdateSlug, monthLabel } from '@/lib/market-snapshot'
import { withUtm } from '@/lib/utm'
import type { CTA } from './cta'

const SITE = 'https://www.joshuafink.com'
const MARKET_UPDATE_SLUG_PREFIX = 'middle-tennessee-market-update-'
const DECEMBER_2026_MONTH = '2026-12'

export const GBP_WEEKLY_PINNED_DATES = [
  '2026-12-29',
  '2027-01-05',
  '2027-01-12',
  '2027-01-19',
] as const

export type GbpWeeklyPinnedDate = (typeof GBP_WEEKLY_PINNED_DATES)[number]

export type GbpWeeklyPayloadKind =
  | 'listing'
  | 'sold'
  | 'market-update'
  | 'tip'
  | 'review'
  | 'blog'

export interface GbpWeeklyPinnedPost {
  summary: string
  approvedCopy: string
  cta: CTA
  kind: GbpWeeklyPayloadKind
  refKey: string
  pinnedDate: GbpWeeklyPinnedDate
}

export interface LiveMarketUpdateTarget {
  slug: string
  month: string
  label: string
  url: string
}

const gbpUtm = (campaign: string) => ({
  source: 'gbp' as const,
  medium: 'auto' as const,
  campaign: `gbp-${campaign}`,
})

/** Approved Tuesday copy, keyed by America/Chicago calendar day. */
export const GBP_WEEKLY_APPROVED_COPY: Record<
  Exclude<GbpWeeklyPinnedDate, '2027-01-19'>,
  string
> = {
  '2026-12-29':
    "Thinking about selling in 2027? Find out what your Middle Tennessee home could sell for with a free, no-obligation home valuation from Joshua Fink, Compass Affiliate Broker, licensed since 2008. You'll get real nearby sales and a straight answer on price. Call or text 615-551-2727.",
  '2027-01-05':
    "Need to sell fast, or want top dollar? You don't have to guess. Joshua Fink with Compass can put a cash offer next to a traditional listing so you can compare your net side by side and choose what fits your timeline. Serving Nashville, Franklin, Brentwood, Spring Hill, Hendersonville, Gallatin and all of Middle Tennessee. Call or text 615-551-2727.",
  '2027-01-12':
    'Recent homes sold by Joshua Fink Group: Overlook Trl, Goodlettsville · Linn Cove Ct, Gallatin · N Berwick Ln, Franklin · New Bristol Ln, Brentwood. Licensed since 2008 with Compass, Joshua helps Middle Tennessee sellers price from real local sales. Thinking of selling? Call or text 615-551-2727.',
}

export function december2026MarketUpdateCopy(): string {
  return marketUpdateReviewCopy('December 2026')
}

export function marketUpdateReviewCopy(label: string): string {
  return (
    `The ${label} Middle Tennessee market update is live, with the latest Greater Nashville REALTORS® numbers for sellers and buyers. Read it at joshuafink.com. And if you've worked with Joshua Fink at Compass, thank you. A quick Google review helps other local families: https://www.joshuafink.com/review. Call or text 615-551-2727.`
  )
}

/**
 * GBP-safe body: drop the listing phone Google treats as spam, and drop the
 * URL scheme so a review link is not a raw http(s) string.
 */
export function gbpPublishSummary(approved: string): string {
  return approved
    .replace(/\s*Call or text 615[-.\s]?551[-.\s]?2727\.?/gi, '')
    .replace(/https?:\/\//gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function learnMore(url: string, campaign: string, content?: string): CTA {
  return {
    actionType: 'LEARN_MORE',
    url: withUtm(url, { ...gbpUtm(campaign), content }),
  }
}

function streetCityProof(street: string, city: string): boolean {
  return closings.some((row) => {
    if (addressIsHeld(row.address)) return false
    const streetOnly = row.address.replace(/^\d+\s+/, '')
    return streetOnly === street && row.city === city
  })
}

/** Street + city pairs named in the Jan 12 closings post. */
export const GBP_WEEKLY_CLOSING_PROOF = [
  { street: 'Overlook Trl', city: 'Goodlettsville' },
  { street: 'Linn Cove Ct', city: 'Gallatin' },
  { street: 'N Berwick Ln', city: 'Franklin' },
  { street: 'New Bristol Ln', city: 'Brentwood' },
] as const

export function weeklyClosingProofIsOnFile(): boolean {
  return GBP_WEEKLY_CLOSING_PROOF.every((row) => streetCityProof(row.street, row.city))
}

type MarketUpdatePost = { slug: string; date: string }

function monthFromMarketUpdateSlug(slug: string): string | null {
  if (!slug.startsWith(MARKET_UPDATE_SLUG_PREFIX)) return null
  const tail = slug.slice(MARKET_UPDATE_SLUG_PREFIX.length)
  const match = /^([a-z]+)-(\d{4})$/.exec(tail)
  if (!match) return null
  const months: Record<string, string> = {
    january: '01',
    february: '02',
    march: '03',
    april: '04',
    may: '05',
    june: '06',
    july: '07',
    august: '08',
    september: '09',
    october: '10',
    november: '11',
    december: '12',
  }
  const mm = months[match[1]]
  if (!mm) return null
  return `${match[2]}-${mm}`
}

function liveMarketUpdates(
  now: Date,
  posts: readonly MarketUpdatePost[],
): MarketUpdatePost[] {
  return posts
    .filter(
      (post) =>
        post.slug.startsWith(MARKET_UPDATE_SLUG_PREFIX) && isBlogPostLive(post, now),
    )
    .sort((a, b) => {
      const aIso = blogDateToIso(a.date) ?? ''
      const bIso = blogDateToIso(b.date) ?? ''
      return bIso.localeCompare(aIso)
    })
}

/**
 * December 2026 market update when that post is live; otherwise the latest
 * live monthly market-update URL so the Jan 19 CTA never points at a 404.
 */
export function resolveLiveMarketUpdate(
  now: Date = new Date(),
  posts: readonly MarketUpdatePost[] = blogPosts,
): LiveMarketUpdateTarget | null {
  const live = liveMarketUpdates(now, posts)
  const decemberSlug = marketUpdateSlug(DECEMBER_2026_MONTH)
  const chosen = live.find((post) => post.slug === decemberSlug) ?? live[0]
  if (!chosen) return null
  const month = monthFromMarketUpdateSlug(chosen.slug)
  if (!month) return null
  return {
    slug: chosen.slug,
    month,
    label: monthLabel(month),
    url: `${SITE}/blog/${chosen.slug}`,
  }
}

function pinnedPost(
  date: GbpWeeklyPinnedDate,
  approvedCopy: string,
  cta: CTA,
  kind: GbpWeeklyPayloadKind,
  refKey: string,
): GbpWeeklyPinnedPost {
  return {
    summary: gbpPublishSummary(approvedCopy),
    approvedCopy,
    cta,
    kind,
    refKey,
    pinnedDate: date,
  }
}

export function pinnedWeeklyGbpPost(
  now: Date = new Date(),
  posts: readonly MarketUpdatePost[] = blogPosts,
): GbpWeeklyPinnedPost | null {
  const day = blogChicagoIsoDate(now)
  switch (day) {
    case '2026-12-29':
      return pinnedPost(
        day,
        GBP_WEEKLY_APPROVED_COPY[day],
        learnMore(`${SITE}/sell`, 'weekly-valuation'),
        'tip',
        'weekly-2026-12-29-valuation',
      )
    case '2027-01-05':
      return pinnedPost(
        day,
        GBP_WEEKLY_APPROVED_COPY[day],
        learnMore(`${SITE}/cash-offer`, 'weekly-cash-offer'),
        'tip',
        'weekly-2027-01-05-cash-offer',
      )
    case '2027-01-12':
      return pinnedPost(
        day,
        GBP_WEEKLY_APPROVED_COPY[day],
        learnMore(`${SITE}/sold`, 'weekly-closings'),
        'sold',
        'weekly-2027-01-12-closings',
      )
    case '2027-01-19': {
      const target = resolveLiveMarketUpdate(now, posts)
      if (!target) return null
      const approvedCopy = marketUpdateReviewCopy(target.label)
      return pinnedPost(
        day,
        approvedCopy,
        learnMore(target.url, 'weekly-market-update', target.slug),
        'market-update',
        `weekly-2027-01-19-${target.month}`,
      )
    }
    default:
      return null
  }
}
