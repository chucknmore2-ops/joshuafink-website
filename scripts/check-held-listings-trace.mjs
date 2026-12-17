/**
 * After `next build`, the private-exclusive list must be inside every
 * serverless trace that can load lib/held-listings.mjs. A missing file
 * is how /api/healthcheck and the cron routes started returning HTML 500s.
 *
 * Run: node scripts/check-held-listings-trace.mjs
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const serverDir = path.join(root, '.next', 'server')

const requiredTraces = [
  'app/api/healthcheck/route.js.nft.json',
  'app/api/cron/indexnow/route.js.nft.json',
  'app/api/cron/gbp-post/route.js.nft.json',
  'app/api/cron/listing-alerts/route.js.nft.json',
  'app/api/cron/listing-events/route.js.nft.json',
  'app/api/cron/linkedin-post/route.js.nft.json',
]

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

function includesHoldFile(nft) {
  return nft.files.some((file) => file.replaceAll('\\', '/').endsWith('config/held-listings.txt'))
}

const failures = []

for (const rel of requiredTraces) {
  const full = path.join(serverDir, rel)
  if (!fs.existsSync(full)) {
    failures.push(`missing trace ${rel}`)
    continue
  }
  const nft = JSON.parse(fs.readFileSync(full, 'utf8'))
  if (!includesHoldFile(nft)) failures.push(`hold list not traced into ${rel}`)
}

const apiTraces = walk(path.join(serverDir, 'app', 'api')).filter((file) => file.endsWith('.nft.json'))
for (const full of apiTraces) {
  const nft = JSON.parse(fs.readFileSync(full, 'utf8'))
  if (!includesHoldFile(nft)) {
    failures.push(`hold list not traced into ${path.relative(serverDir, full)}`)
  }
}

const sitemapTraces = walk(path.join(serverDir, 'app')).filter((file) => {
  const rel = path.relative(serverDir, file).replaceAll('\\', '/')
  return rel.endsWith('.nft.json') && rel.includes('sitemap')
})
if (sitemapTraces.length === 0) {
  failures.push('no sitemap serverless trace (ISR would crash on revalidate)')
} else {
  for (const full of sitemapTraces) {
    const nft = JSON.parse(fs.readFileSync(full, 'utf8'))
    if (!includesHoldFile(nft)) {
      failures.push(`hold list not traced into ${path.relative(serverDir, full)}`)
    }
  }
}

const serverJs = walk(serverDir).filter((file) => file.endsWith('.js'))
const readers = []
for (const file of serverJs) {
  const source = fs.readFileSync(file, 'utf8')
  if (source.includes('held-listings.txt')) readers.push({ file, source })
}
if (readers.length === 0) {
  failures.push('built server never mentions config/held-listings.txt')
} else if (!readers.some((entry) => entry.source.includes('process.cwd'))) {
  failures.push('built server reads held-listings.txt without process.cwd()')
}

const clientHits = []
for (const file of walk(path.join(root, '.next', 'static'))) {
  if (!/\.(js|css|html|txt|json)$/.test(file)) continue
  const source = fs.readFileSync(file, 'utf8')
  if (/newhaven/i.test(source)) clientHits.push(path.relative(root, file))
}
if (clientHits.length > 0) {
  failures.push(`private exclusive leaked into client output: ${clientHits.join(', ')}`)
}

if (failures.length > 0) {
  for (const failure of failures) console.error(failure)
  process.exit(1)
}

console.log(`held-listings.txt is traced into ${apiTraces.length} API routes and the sitemap`)
