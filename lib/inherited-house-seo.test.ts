import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { blogPostMetadata, blogPosts } from './blog.ts'

const SLUG = 'selling-inherited-house-nashville-tennessee'
const H1 = 'Selling an Inherited House in Nashville & Middle Tennessee: A Probate-to-Closing Guide'
const EXCERPT =
  'Inheriting a house in Middle Tennessee brings grief and a long to-do list at the same time. Here is a calm, practical walk-through of probate basics, coordinating with siblings, and the three real paths to selling.'
const SEO_TITLE = 'Sell an Inherited House in Nashville & Franklin TN | Compass'
const SEO_DESCRIPTION =
  'Sell an inherited house in Nashville or Franklin with a cash offer or listing with an agent. Josh has been licensed since 2008. Call or text 615-551-2727.'

const post = blogPosts.find((entry) => entry.slug === SLUG)

test('inherited-house search snippet is short, absolute, and uses only verified claims', () => {
  assert.ok(post)
  assert.equal(post.title, H1)
  assert.equal(post.excerpt, EXCERPT)
  assert.equal(post.seoTitle, SEO_TITLE)
  assert.equal(post.seoDescription, SEO_DESCRIPTION)
  assert.ok(SEO_TITLE.length <= 60, `title is ${SEO_TITLE.length}`)
  assert.ok(
    SEO_DESCRIPTION.length >= 150 && SEO_DESCRIPTION.length <= 160,
    `description is ${SEO_DESCRIPTION.length}`,
  )
  assert.match(SEO_TITLE, /^Sell an Inherited House in Nashville & Franklin TN/)
  assert.match(SEO_DESCRIPTION, /a cash offer or listing with an agent/)
  assert.match(SEO_DESCRIPTION, /Josh has been licensed since 2008/)
  assert.match(SEO_DESCRIPTION, /615-551-2727/)
  assert.match(SEO_DESCRIPTION, /Nashville/)
  assert.match(SEO_DESCRIPTION, /Franklin/)
  assert.doesNotMatch(`${SEO_TITLE}\n${SEO_DESCRIPTION}`, /Parks|615-551-3399|6155513399|17\+ years|17 years/)
  assert.doesNotMatch(SEO_DESCRIPTION, /grief|to-do list/)

  const seo = blogPostMetadata(post)
  assert.deepEqual(seo.title, { absolute: SEO_TITLE })
  assert.equal(seo.description, SEO_DESCRIPTION)
  assert.match(SEO_TITLE, /\| Compass$/)

  assert.match(post.content, /^If you are reading this, you have probably just lost a parent/)
  assert.doesNotMatch(post.content, /seoTitle|Sell an Inherited House in Nashville & Franklin TN \| Compass/)
})

test('posts that set search metadata keep the H1 and schema on the article fields', () => {
  const overridden = blogPosts.filter((entry) => entry.seoTitle || entry.seoDescription)
  assert.deepEqual(
    overridden.map((entry) => entry.slug),
    [SLUG, 'best-neighborhoods-brentwood-tn', 'cool-springs-vs-downtown-franklin'],
  )

  for (const entry of blogPosts) {
    if (
      entry.slug === SLUG ||
      entry.slug === 'best-neighborhoods-brentwood-tn' ||
      entry.slug === 'cool-springs-vs-downtown-franklin'
    ) continue
    const seo = blogPostMetadata(entry)
    assert.equal(seo.title, entry.title, entry.slug)
    assert.equal(seo.description, entry.excerpt, entry.slug)
  }

  const page = readFileSync('app/blog/[slug]/page.tsx', 'utf8')
  const layout = readFileSync('app/layout.tsx', 'utf8')
  const image = readFileSync('app/blog/[slug]/opengraph-image.tsx', 'utf8')
  const metaStart = page.indexOf('export async function generateMetadata')
  const metaEnd = page.indexOf('function parseInlineMarkdown')
  const meta = page.slice(metaStart, metaEnd)
  assert.ok(metaStart >= 0 && metaEnd > metaStart)
  assert.match(layout, /template: '%s \| Joshua Fink \| Compass Real Estate'/)
  assert.match(meta, /const seo = blogPostMetadata\(post\)/)
  assert.equal(meta.match(/title: seo\.title/g)?.length, 3)
  assert.equal(meta.match(/description: seo\.description/g)?.length, 3)
  const metaCode = meta.replace(/\/\/.*$/gm, '')
  assert.doesNotMatch(metaCode, /post\.title|post\.excerpt|post\.seoTitle|post\.seoDescription/)
  assert.match(page, /headline: post\.title/)
  assert.match(page, /description: post\.excerpt/)
  assert.match(page, /\{post\.title\}/)
  assert.match(page, /\{post\.excerpt\}/)
  assert.doesNotMatch(page, /headline: (seo|post\.seo)/)
  assert.match(image, /post\?\.title/)
  assert.doesNotMatch(image, /seoTitle|seoDescription/)
})
