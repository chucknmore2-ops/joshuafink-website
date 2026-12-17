/**
 * Private-exclusive hold list. Plain JS so the Compass sync (node, not tsx)
 * and the Next.js app share one matcher. The list itself is
 * config/held-listings.txt.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const HELD_LISTINGS_FILE = path.join(root, 'config', 'held-listings.txt')

export function normalizeHeldText(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[-_/]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Comment lines, blanks, and needles too short to be a street address are dropped. */
export function parseHeldNeedles(text) {
  const needles = []
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const needle = line.replace(/\s+#.*$/, '').trim()
    if (needle.length < 5 || !/\d/.test(needle)) continue
    needles.push(needle)
  }
  return needles
}

let cachedNeedles = null

export function loadHeldNeedles() {
  if (cachedNeedles) return cachedNeedles
  const text = fs.readFileSync(HELD_LISTINGS_FILE, 'utf8')
  cachedNeedles = parseHeldNeedles(text)
  return cachedNeedles
}

export function addressIsHeld(address, needles = loadHeldNeedles()) {
  const hay = normalizeHeldText(address)
  if (!hay) return false
  return needles.some((needle) => hay.includes(normalizeHeldText(needle)))
}

export function excludeHeldListings(listings, needles = loadHeldNeedles()) {
  return listings.filter((listing) => !addressIsHeld(listing?.address, needles))
}
