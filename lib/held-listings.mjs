/**
 * Private-exclusive hold list. Plain JS so the Compass sync (node, not tsx)
 * and the Next.js app share one matcher. The list itself is
 * config/held-listings.txt.
 *
 * Read it from process.cwd(), not from import.meta.url alone. Webpack
 * replaces import.meta.url with the build-machine path, so the serverless
 * bundle was opening /vercel/build/config/held-listings.txt and every route
 * that imports this module crashed while loading. On Vercel the function's
 * working directory is the project root, and next.config copies the text
 * file into that trace. The import.meta.url candidate remains for the
 * unbundled Compass sync when it is not started from the repo root.
 *
 * If every candidate fails, the matcher holds every address. A missing list
 * must not publish a private exclusive.
 */

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const HOLD_ALL = Object.freeze({ holdAll: true })

export const HELD_LISTINGS_FILE = path.join(process.cwd(), 'config', 'held-listings.txt')

export function isHoldAll(needles) {
  return Boolean(needles && needles.holdAll === true)
}

export function heldListingsCandidates() {
  const candidates = [path.join(process.cwd(), 'config', 'held-listings.txt')]
  // Bracket access so the build does not inline an empty build-time value.
  const lambdaRoot = process.env['LAMBDA_TASK_ROOT']
  if (lambdaRoot) {
    const fromLambda = path.join(lambdaRoot, 'config', 'held-listings.txt')
    if (!candidates.includes(fromLambda)) candidates.push(fromLambda)
  }
  try {
    const fromModule = path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      '..',
      'config',
      'held-listings.txt',
    )
    if (!candidates.includes(fromModule)) candidates.push(fromModule)
  } catch {
    // import.meta.url is unavailable in some bundles.
  }
  return candidates
}

export function readHeldListingsText(candidates = heldListingsCandidates()) {
  for (const file of candidates) {
    try {
      return fs.readFileSync(file, 'utf8')
    } catch {
      // Try the next location. A missing file must not throw into route init.
    }
  }
  return null
}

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

/** null means the list could not be read: hold every address. */
export function needlesFromHoldText(text) {
  if (text == null) return HOLD_ALL
  return parseHeldNeedles(text)
}

let cachedNeedles = null

export function loadHeldNeedles() {
  if (cachedNeedles) return cachedNeedles
  let text = null
  try {
    text = readHeldListingsText()
  } catch {
    text = null
  }
  if (text == null) {
    console.error('[held-listings] hold list unreadable; holding every listing')
  }
  cachedNeedles = needlesFromHoldText(text)
  return cachedNeedles
}

export function addressIsHeld(address, needles = loadHeldNeedles()) {
  if (isHoldAll(needles)) return true
  const hay = normalizeHeldText(address)
  if (!hay) return false
  return needles.some((needle) => hay.includes(normalizeHeldText(needle)))
}

export function excludeHeldListings(listings, needles = loadHeldNeedles()) {
  if (isHoldAll(needles)) return []
  return listings.filter((listing) => !addressIsHeld(listing?.address, needles))
}
