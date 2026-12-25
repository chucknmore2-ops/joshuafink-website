// Explicit .ts extension so Node's built-in test runner can resolve this
// module directly (it does not do extensionless resolution). Webpack and
// TypeScript both handle the explicit form fine — see market-seo.test.ts.
import { type Suburb } from './suburbs.ts'

/**
 * Search titles and descriptions for /market and /market/<city>-tn.
 * Titles stay at 55–60 characters and put the city median ahead of Google's
 * cutoff. Descriptions stay at 145–155 characters. Pages set these as
 * absolute titles so the layout suffix is not appended.
 */

export const MARKET_HUB_SEARCH_TITLE =
  'Middle Tennessee Housing Market Reports for 2026 | Compass'

export const MARKET_HUB_SEARCH_DESCRIPTION =
  '2026 market reports for Franklin, Brentwood, Spring Hill, Nashville, and Middle TN. Median price, days on market, and YoY change. Joshua Fink at Compass.'

const TITLE_SUFFIXES = [
  ' | 2026 Compass Report',
  ' | Compass Report',
  ' | 2026 Compass',
  ' | 2026 Report',
  ' | Compass',
  ' | 2026',
  '',
] as const

function pickLength(candidates: string[], min: number, max: number): string {
  const fitting = candidates.filter((value) => value.length <= max)
  const inRange = fitting.filter((value) => value.length >= min)
  const pool = inRange.length > 0 ? inRange : fitting
  if (pool.length === 0) return candidates[candidates.length - 1] ?? ''
  return pool.reduce((best, value) => (value.length > best.length ? value : best))
}

export function marketCitySearchTitle(suburb: Suburb): string {
  const base = `${suburb.displayName} Market: Median ${suburb.medianPrice}`
  return pickLength(
    TITLE_SUFFIXES.map((suffix) => `${base}${suffix}`),
    55,
    60,
  )
}

export function marketCitySearchDescription(suburb: Suburb): string {
  const core =
    `${suburb.displayName} 2026 market: median ${suburb.medianPrice}, ` +
    `${suburb.avgDaysOnMarket} median days on market, ${suburb.yoyChange} YoY. ` +
    `Joshua Fink at Compass, licensed since 2008.`
  return pickLength(
    [`${core} Call 615-551-2727.`, `${core} Call or text 615-551-2727.`],
    145,
    155,
  )
}
