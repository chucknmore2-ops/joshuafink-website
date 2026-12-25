import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { blogDateToIso, blogPostMetadata, blogPosts } from './blog.ts'
import { closings, type Closing } from './closings.ts'
import { getSiteUrlCatalog } from './site-urls.ts'
import { closingStreetName } from './brentwood-neighborhood-sales.ts'
import {
  franklinClosedSales,
  franklinClosedSalesMarkdown,
} from './franklin-closed-sales.ts'

const SLUG = 'cool-springs-vs-downtown-franklin'
const H1 = 'Cool Springs vs Downtown Franklin: Which Side of Franklin Should You Live On?'
const SEO_TITLE = 'Cool Springs vs Downtown Franklin, TN: Where to Live'
const SEO_DESCRIPTION =
  'Cool Springs vs Downtown Franklin, TN: walkability, commute, housing, and recent Franklin streets. Joshua Fink, Compass, licensed since 2008. 615-551-2727.'

const HOUSE_NUMBERS = ['159', '931', '414', '833', '601', '1012', '103', '111', '2016']
const SALE_PRICES = [
  '1147900',
  '624900',
  '824500',
  '1975000',
  '270000',
  '675000',
  '760000',
  '1100000',
  '383000',
]

const post = blogPosts.find((entry) => entry.slug === SLUG)

function salesSection(content: string): string {
  const start = content.indexOf('## Recent Franklin sales')
  assert.ok(start >= 0, 'sales section heading missing')
  const rest = content.slice(start)
  const next = rest.indexOf('\n## ')
  return (next === -1 ? rest : rest.slice(0, next)).trim()
}

function franklinRows(): Closing[] {
  return closings.filter(
    (row) => row.city === 'Franklin' && row.state === 'TN' && row.status === 'Closed',
  )
}

test('the Cool Springs vs downtown Franklin search title is absolute and 60 characters or fewer', () => {
  assert.ok(post)
  assert.equal(post.title, H1)
  assert.equal(post.date, 'May 5, 2026')
  assert.equal(post.dateModified, 'December 25, 2026')
  assert.equal(blogDateToIso(post.date), '2026-05-05')
  assert.equal(blogDateToIso(post.dateModified), '2026-12-25')
  assert.equal(post.seoTitle, SEO_TITLE)
  assert.equal(post.seoDescription, SEO_DESCRIPTION)
  assert.ok(SEO_TITLE.length <= 60, `title is ${SEO_TITLE.length}`)
  assert.equal(SEO_TITLE.length, 52)
  assert.ok(
    SEO_DESCRIPTION.length >= 150 && SEO_DESCRIPTION.length <= 160,
    `description is ${SEO_DESCRIPTION.length}`,
  )
  assert.equal(SEO_DESCRIPTION.length, 155)
  assert.match(SEO_TITLE, /^Cool Springs vs Downtown Franklin/)
  assert.match(SEO_DESCRIPTION, /recent Franklin streets/)
  assert.match(SEO_DESCRIPTION, /licensed since 2008/)
  assert.match(SEO_DESCRIPTION, /615-551-2727/)
  assert.match(SEO_DESCRIPTION, /Compass/)
  assert.doesNotMatch(
    `${SEO_TITLE}\n${SEO_DESCRIPTION}\n${post.excerpt}`,
    /Parks|615-551-3399|6155513399|17\+ years|17 years|1419 Newhaven/,
  )

  const seo = blogPostMetadata(post)
  assert.deepEqual(seo.title, { absolute: SEO_TITLE })
  assert.equal(seo.description, SEO_DESCRIPTION)
  assert.doesNotMatch(post.content, /seoTitle|Cool Springs vs Downtown Franklin, TN: Where to Live/)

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
  assert.equal(listed.lastModified?.toISOString(), '2026-12-25T12:00:00.000Z')
})

test('Recent Franklin sales are the Tennessee closings, street and city only, with no prices or house numbers', () => {
  assert.ok(post)
  const rows = franklinRows()
  assert.equal(rows.length, 9)
  const sales = franklinClosedSales()
  const section = salesSection(post.content)
  const markdown = franklinClosedSalesMarkdown()
  assert.equal(section, markdown)
  assert.equal(sales.length, rows.length)
  assert.deepEqual(
    sales.map((sale) => sale.label),
    [
      'N Berwick Ln, Franklin',
      'Glass St, Franklin',
      'Parish Pl, Franklin',
      'Highgrove Cir, Franklin',
      'Boyd Mill Ave, Franklin',
      'Walton Rd, Franklin',
      'Moss Ln, Franklin',
      'Battlefield Dr, Franklin',
      'Glastonbury Dr, Franklin',
    ],
  )

  const source = readFileSync('lib/franklin-closed-sales.ts', 'utf8')
  assert.doesNotMatch(source, /soldPrice|formatSoldPrice|daysOnMarket/)

  assert.doesNotMatch(section, /\$/)
  assert.doesNotMatch(section, /sold price|days on market|sqft|client/i)
  assert.doesNotMatch(section, /\d{4}-\d{2}-\d{2}/)
  assert.doesNotMatch(section, /Parks|615-551-3399|6155513399|17\+ years|17 years|1419 Newhaven/)
  assert.match(section, /does not name Cool Springs or downtown Franklin/)
  assert.match(section, /the 9 Franklin, TN closings/)
  assert.match(section, /July 2020 through August 2026/)
  assert.match(section, /\/buy\/franklin-tn/)
  assert.match(section, /\/sell\/franklin-tn/)
  assert.match(section, /\/best-realtor-franklin-tn/)
  assert.match(section, /\/sold/)

  for (const row of rows) {
    assert.equal(section.includes(String(row.soldPrice)), false, String(row.soldPrice))
    const house = row.address.match(/^(\d+)\b/)
    assert.ok(house, row.address)
    assert.doesNotMatch(section, new RegExp(`\\b${house[1]}\\b`), row.address)
    assert.equal(section.includes(row.address), false, row.address)
    assert.equal(section.includes(closingStreetName(row.address)), true, row.address)
  }
  for (const price of SALE_PRICES) assert.equal(section.includes(price), false, price)
  for (const number of HOUSE_NUMBERS) {
    assert.doesNotMatch(section, new RegExp(`\\b${number}\\b`), number)
  }
  assert.equal(section.includes('H6'), false)
  assert.equal(section.includes('#H6'), false)

  const outside = closings.filter((row) => row.city !== 'Franklin' || row.state !== 'TN')
  for (const row of outside) {
    assert.equal(franklinClosedSales([row]).length, 0, row.address)
  }
})

test('the comparison links Franklin guides, keeps Compass copy rules, and keeps the cash-offer path', () => {
  assert.ok(post)
  assert.match(post.content, /\/neighborhoods\/cool-springs-franklin-tn/)
  assert.match(post.content, /\/buy\/franklin-tn/)
  assert.match(post.content, /\/sell\/franklin-tn/)
  assert.match(post.content, /\/best-realtor-franklin-tn/)
  assert.match(post.content, /\/market\/franklin-tn/)
  assert.match(post.content, /\/cash-offer\/franklin-tn/)
  assert.match(post.content, /licensed since 2008/)
  assert.match(post.content, /Compass Real Estate/)
  assert.match(post.content, /615-551-2727/)
  assert.ok(post.faq && post.faq.length >= 3 && post.faq.length <= 5)
  const blob = [
    post.title,
    post.excerpt,
    post.content,
    post.seoTitle ?? '',
    post.seoDescription ?? '',
    ...(post.faq ?? []).map((faq) => `${faq.q} ${faq.a}`),
  ].join('\n')
  assert.doesNotMatch(blob, /Parks|615-551-3399|6155513399|17\+ years|17 years|1419 Newhaven/)
  assert.doesNotMatch(blob, /\$1,147,900|\$624,900|\$1,975,000|\$270,000/)
  for (const price of SALE_PRICES) assert.equal(blob.includes(price), false, price)
  for (const number of HOUSE_NUMBERS) {
    assert.doesNotMatch(post.content, new RegExp(`\\b${number} (?:N Berwick|Glass|Parish|Highgrove|Boyd Mill|Walton|Moss|Battlefield|Glastonbury)`))
  }
})
