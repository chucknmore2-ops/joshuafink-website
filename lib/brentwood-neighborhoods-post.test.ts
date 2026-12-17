import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { blogDateToIso, blogPostMetadata, blogPosts } from './blog.ts'
import { closings, type Closing } from './closings.ts'
import { getSiteUrlCatalog } from './site-urls.ts'
import {
  brentwoodNeighborhoodHref,
  brentwoodNeighborhoodSales,
  brentwoodNeighborhoodSalesMarkdown,
  closingStreetName,
  type ClosingWithNeighborhood,
} from './brentwood-neighborhood-sales.ts'

const SLUG = 'best-neighborhoods-brentwood-tn'
const H1 = "The Best Neighborhoods in Brentwood, TN: A Local's Guide"
const SEO_TITLE = 'Best Neighborhoods in Brentwood, TN (2026 Local Guide)'
const SEO_DESCRIPTION =
  'Brentwood, TN neighborhood guide: Governors Club, Annandale, Raintree Forest, Taramore, and Flagstone. Joshua Fink, Compass, licensed since 2008. 615-551-2727.'

const post = blogPosts.find((entry) => entry.slug === SLUG)

function salesSection(content: string): string {
  const start = content.indexOf('## Recent Brentwood sales')
  assert.ok(start >= 0, 'sales section heading missing')
  const rest = content.slice(start)
  const next = rest.indexOf('\n## ')
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

function brentwoodRows(): Closing[] {
  return closings.filter(
    (row) => row.city === 'Brentwood' && row.state === 'TN' && row.status === 'Closed',
  )
}

test('the Brentwood neighborhoods search title is absolute and 60 characters or fewer', () => {
  assert.ok(post)
  assert.equal(post.title, H1)
  assert.equal(post.date, 'March 5, 2026')
  assert.equal(post.dateModified, 'December 17, 2026')
  assert.equal(blogDateToIso(post.date), '2026-03-05')
  assert.equal(blogDateToIso(post.dateModified), '2026-12-17')
  assert.equal(post.seoTitle, SEO_TITLE)
  assert.equal(post.seoDescription, SEO_DESCRIPTION)
  assert.ok(SEO_TITLE.length <= 60, `title is ${SEO_TITLE.length}`)
  assert.equal(SEO_TITLE.length, 54)
  assert.ok(
    SEO_DESCRIPTION.length >= 150 && SEO_DESCRIPTION.length <= 160,
    `description is ${SEO_DESCRIPTION.length}`,
  )
  assert.match(SEO_TITLE, /^Best Neighborhoods in Brentwood, TN/)
  assert.match(SEO_DESCRIPTION, /Governors Club, Annandale, Raintree Forest, Taramore, and Flagstone/)
  assert.match(SEO_DESCRIPTION, /licensed since 2008/)
  assert.match(SEO_DESCRIPTION, /615-551-2727/)
  assert.match(SEO_DESCRIPTION, /Compass/)
  assert.doesNotMatch(
    `${SEO_TITLE}\n${SEO_DESCRIPTION}\n${post.excerpt}`,
    /Parks|615-551-3399|6155513399|17\+ years|17 years/,
  )

  const seo = blogPostMetadata(post)
  assert.deepEqual(seo.title, { absolute: SEO_TITLE })
  assert.equal(seo.description, SEO_DESCRIPTION)
  assert.doesNotMatch(post.content, /seoTitle|Best Neighborhoods in Brentwood, TN \(2026 Local Guide\)/)

  const page = readFileSync('app/blog/[slug]/page.tsx', 'utf8')
  const layout = readFileSync('app/layout.tsx', 'utf8')
  assert.match(layout, /template: '%s \| Joshua Fink \| Compass Real Estate'/)
  assert.match(page, /const seo = blogPostMetadata\(post\)/)
  assert.equal(page.match(/title: seo\.title/g)?.length, 3)
  assert.match(page, /Last updated/)
  assert.match(page, /dateModified: modifiedIso/)
  assert.match(page, /datePublished: publishedIso/)

  const listed = getSiteUrlCatalog().find((entry) => entry.path === `/blog/${SLUG}`)
  assert.ok(listed)
  assert.equal(listed.lastModified?.toISOString(), '2026-12-17T12:00:00.000Z')
})

test('Recent Brentwood sales are the Tennessee closings, street only, with no prices or house numbers', () => {
  assert.ok(post)
  const rows = brentwoodRows()
  assert.ok(rows.length > 0)
  const sales = brentwoodNeighborhoodSales()
  const section = salesSection(post.content)
  const markdown = brentwoodNeighborhoodSalesMarkdown()
  assert.equal(section, markdown)
  assert.equal(sales.length, rows.length)
  assert.deepEqual(
    sales.map((sale) => sale.label),
    sales.map((sale) => sale.street),
  )
  assert.ok(sales.every((sale) => sale.neighborhood === undefined && sale.href === undefined))

  const source = readFileSync('lib/brentwood-neighborhood-sales.ts', 'utf8')
  assert.doesNotMatch(source, /soldPrice|formatSoldPrice/)

  assert.doesNotMatch(section, /\$/)
  assert.doesNotMatch(section, /sold price|days on market|sqft|client/i)
  assert.doesNotMatch(section, /\d{4}-\d{2}-\d{2}/)
  assert.doesNotMatch(section, /Parks|615-551-3399|6155513399|17\+ years|17 years/)
  assert.match(section, /does not name a subdivision/)
  assert.match(section, new RegExp(`the ${rows.length} Brentwood, TN closings`))

  for (const row of rows) {
    assert.equal(section.includes(String(row.soldPrice)), false, String(row.soldPrice))
    const house = row.address.match(/^(\d+)\b/)
    assert.ok(house, row.address)
    assert.doesNotMatch(section, new RegExp(`\\b${house[1]}\\b`), row.address)
    const lot = row.address.match(/\bLot\s+(\d+)\s*$/i)
    if (lot) assert.doesNotMatch(section, new RegExp(`\\b${lot[1]}\\b`), row.address)
    assert.equal(section.includes(row.address), false, row.address)
  }

  const outside = closings.filter((row) => row.city !== 'Brentwood' || row.state !== 'TN')
  for (const row of outside) {
    assert.equal(brentwoodNeighborhoodSales([row]).length, 0, row.address)
  }
})

test('a subdivision is shown and linked only when the closing row and a Brentwood guide both name it', () => {
  const base = brentwoodRows()[0]
  assert.ok(base)
  const withAnnandale: ClosingWithNeighborhood = { ...base, neighborhood: 'Annandale' }
  const withUnknown: ClosingWithNeighborhood = { ...base, subdivision: 'Taramore' }
  const withBlank: ClosingWithNeighborhood = { ...base, neighborhood: '   ' }

  assert.equal(brentwoodNeighborhoodHref('Annandale'), '/neighborhoods/annandale-brentwood-tn')
  assert.equal(brentwoodNeighborhoodHref("Governor's Club"), '/neighborhoods/governors-club-brentwood-tn')
  assert.equal(brentwoodNeighborhoodHref('Taramore'), undefined)

  const annandale = brentwoodNeighborhoodSales([withAnnandale])
  assert.deepEqual(annandale, [
    {
      street: closingStreetName(base.address),
      neighborhood: 'Annandale',
      href: '/neighborhoods/annandale-brentwood-tn',
      label: `${closingStreetName(base.address)}, [Annandale](/neighborhoods/annandale-brentwood-tn)`,
    },
  ])

  const unknown = brentwoodNeighborhoodSales([withUnknown])
  assert.equal(unknown[0].href, undefined)
  assert.equal(unknown[0].label, `${closingStreetName(base.address)}, Taramore`)
  assert.equal(brentwoodNeighborhoodSales([withBlank])[0].label, closingStreetName(base.address))

  const nashville: Closing = { ...base, city: 'Nashville', state: 'TN' }
  assert.equal(brentwoodNeighborhoodSales([nashville]).length, 0)
})

test('the guide links existing Brentwood neighborhood pages and keeps the cash-offer path', () => {
  assert.ok(post)
  assert.match(post.content, /\/neighborhoods\/governors-club-brentwood-tn/)
  assert.match(post.content, /\/neighborhoods\/annandale-brentwood-tn/)
  assert.match(post.content, /\/neighborhoods\/raintree-forest-brentwood-tn/)
  assert.match(post.content, /Williamson County Schools district/)
  assert.match(post.content, /\/blog\/best-williamson-county-school-zones-2026/)
  assert.match(post.content, /\/cash-offer\/brentwood-tn/)
  assert.match(post.content, /615-551-2727/)
  assert.doesNotMatch(post.content, /Parks|615-551-3399|6155513399|17\+ years|17 years/)
  assert.doesNotMatch(post.content, /\/neighborhoods\/taramore|\/neighborhoods\/flagstone|\/neighborhoods\/brenthaven/)
})
