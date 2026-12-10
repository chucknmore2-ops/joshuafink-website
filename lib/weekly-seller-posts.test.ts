import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  blogChicagoIsoDate,
  blogDateToIso,
  blogPosts,
  isBlogPostLive,
  liveBlogPosts,
} from './blog.ts'
import { getSiteUrlCatalog } from './site-urls.ts'

const strategy = readFileSync('docs/content-keyword-strategy.md', 'utf8')

const POSTS = [
  {
    slug: 'winter-home-maintenance-middle-tennessee',
    date: 'December 15, 2026',
    iso: '2026-12-15',
    title: 'Winter Home Prep in Middle Tennessee: The Maintenance an Inspector Will Flag',
    keyword: /winter home maintenance in Tennessee/i,
    hrefs: [
      '/sell/spring-hill-tn',
      '/sell/nashville-tn',
      '/sell/murfreesboro-tn',
      '/cash-offer/spring-hill-tn',
      '/cash-offer/nashville-tn',
      '/cash-offer/murfreesboro-tn',
      '/blog/tennessee-home-inspection-guide',
      '/contact',
    ],
    figures: ['$501,321', '$457,132', '$426,703', '67 days', '$3,000-$15,000+', '12-18 years'],
  },
  {
    slug: 'buy-and-sell-a-house-at-the-same-time-middle-tennessee',
    date: 'December 22, 2026',
    iso: '2026-12-22',
    title: 'Buying and Selling at the Same Time in Middle Tennessee',
    keyword: /buying and selling a house at the same time/i,
    hrefs: [
      '/cash-offer/franklin-tn',
      '/cash-offer/nashville-tn',
      '/sell/nashville-tn',
      '/sell/franklin-tn',
      '/sell/murfreesboro-tn',
      '/contact',
    ],
    figures: ['$457,132', '$849,409', '$426,703', '70-85%', '30-45 days'],
  },
  {
    slug: 'prepare-house-to-sell-this-spring-middle-tennessee',
    date: 'December 29, 2026',
    iso: '2026-12-29',
    title: 'Getting Your Middle Tennessee Home Ready to List This Spring: The 90-Day Plan',
    keyword: /preparing a house to sell this spring/i,
    hrefs: [
      '/sell/franklin-tn',
      '/sell/nolensville-tn',
      '/sell/brentwood-tn',
      '/cash-offer/franklin-tn',
      '/cash-offer/nolensville-tn',
      '/contact',
      '/blog/winter-home-maintenance-middle-tennessee',
      '/blog/buy-and-sell-a-house-at-the-same-time-middle-tennessee',
    ],
    figures: ['$849,409', '$969,326', '$1,281,609', '5.6 months'],
  },
] as const

function wordCount(content: string): number {
  return content
    .replace(/\[[^\]]+\]\([^)]+\)/g, ' ')
    .replace(/[#*_`>-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
}

function blobOf(entry: NonNullable<(typeof blogPosts)[number]>): string {
  return [
    entry.title,
    entry.excerpt,
    entry.content,
    entry.disclosure ?? '',
    entry.leadCta?.title ?? '',
    entry.leadCta?.body ?? '',
    ...(entry.faq ?? []).map((f) => `${f.q} ${f.a}`),
  ].join('\n')
}

test('December seller posts match the calendar dates and stay hidden until then', () => {
  for (const spec of POSTS) {
    const post = blogPosts.find((entry) => entry.slug === spec.slug)
    assert.ok(post, spec.slug)
    assert.equal(post.title, spec.title)
    assert.equal(post.date, spec.date)
    assert.equal(post.dateModified, spec.date)
    assert.equal(blogDateToIso(post.date), spec.iso)
    assert.equal(post.category, 'For Sellers')
    assert.ok(post.faq && post.faq.length >= 3 && post.faq.length <= 5)
    const words = wordCount(post.content)
    assert.ok(words >= 1200 && words <= 1600, `${spec.slug} expected 1200-1600 words, got ${words}`)
    assert.match(strategy, new RegExp(spec.slug))
    assert.match(strategy, new RegExp(`scheduled ${spec.iso}`))

    const before = new Date(`${spec.iso}T05:59:00.000Z`)
    const onDay = new Date(`${spec.iso}T06:00:00.000Z`)
    assert.equal(blogChicagoIsoDate(before) < spec.iso, true)
    assert.equal(isBlogPostLive(post, before), false, `${spec.slug} should be hidden late on the prior Chicago day`)
    assert.equal(blogChicagoIsoDate(onDay), spec.iso)
    assert.equal(isBlogPostLive(post, onDay), true, `${spec.slug} should be live at midnight Chicago`)
    assert.equal(
      liveBlogPosts(before).some((entry) => entry.slug === spec.slug),
      false,
    )
    assert.equal(
      liveBlogPosts(onDay).some((entry) => entry.slug === spec.slug),
      true,
    )
  }
})

test('December seller posts use published figures, Compass, and the cell number only', () => {
  for (const spec of POSTS) {
    const post = blogPosts.find((entry) => entry.slug === spec.slug)
    assert.ok(post)
    const blob = blobOf(post)
    assert.match(blob, spec.keyword)
    for (const href of spec.hrefs) {
      assert.match(post.content, new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    }
    for (const figure of spec.figures) {
      assert.match(blob, new RegExp(figure.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
    }
    assert.match(blob, /licensed since 2008/)
    assert.match(blob, /40\+ homes a year/)
    assert.match(blob, /TREC #351484/)
    assert.match(blob, /Compass Real Estate/)
    assert.match(blob, /615-551-2727/)
    assert.match(blob, /8119 Isabella Lane Suite 105, Brentwood, TN 37027/)
    assert.doesNotMatch(blob, /\bParks\b/)
    assert.doesNotMatch(blob, /RE\/MAX/)
    assert.doesNotMatch(blob, /615-551-3399|6155513399/)
    assert.doesNotMatch(blob, /licensed for 18 years|18 years of experience/i)
  }

  const today = blogChicagoIsoDate(new Date())
  const catalog = getSiteUrlCatalog()
  for (const spec of POSTS) {
    const listed = catalog.find((entry) => entry.path === `/blog/${spec.slug}`)
    if (spec.iso > today) assert.equal(listed, undefined, `${spec.slug} is in the sitemap early`)
    else assert.ok(listed, `${spec.slug} should be in the sitemap on ${today}`)
  }
})
