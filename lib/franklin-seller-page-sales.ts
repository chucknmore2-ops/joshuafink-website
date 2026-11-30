import { formatMedianDays, medianDaysOnMarket } from '@/lib/county-seller-listings'
import {
  franklinSellerListings,
  type FranklinSellerListing,
} from '@/lib/franklin-seller-listings'
import { suburbs } from '@/lib/suburbs'

/**
 * The Franklin seller FAQ states Redfin's median days on market. The
 * snapshot card on /sell/franklin-tn shows a different figure (the average).
 * The comparison uses this median only.
 */
const REDFIN_MEDIAN_FAQ = /^The median days on market in Franklin is (\d+) \(Redfin, as of ([^)]+)\)\./

const SOURCE_MEDIAN_LABEL = 'the median days on market is 61'
const PAGE_AVERAGE_LABEL = 'the average days on market is 61'

/** Spelled out so the snapshot's 61 is not read as the Redfin median. */
export const FRANKLIN_SNAPSHOT_DOM_LABEL = 'Average days on market'

export function franklinRedfinMedianDays(
  faqs: readonly { q: string; a: string }[] = suburbs['franklin-tn'].faqs,
): { days: number; asOf: string } {
  const faq = faqs.find((item) => item.q === 'How long does it take to sell a home in Franklin?')
  const match = faq ? REDFIN_MEDIAN_FAQ.exec(faq.a) : null
  if (!match) throw new Error('Franklin seller FAQ is missing the Redfin median days on market')
  return { days: Number(match[1]), asOf: match[2] }
}

/**
 * Median of these Franklin closings against the Redfin median on the same
 * page. The number comes from the closings. The Redfin figure comes from
 * the existing seller FAQ. Neither side is the snapshot average.
 */
export function franklinSellerPageDomComparison(
  rows: readonly FranklinSellerListing[] = franklinSellerListings,
  faqs: readonly { q: string; a: string }[] = suburbs['franklin-tn'].faqs,
): string {
  if (rows.length === 0) throw new Error('no Franklin listings')
  const median = medianDaysOnMarket(rows)
  const medianLabel = formatMedianDays(median)
  const redfin = franklinRedfinMedianDays(faqs)
  const year = rows.map((row) => row.closeDate.slice(0, 4)).sort()[0]
  const closingWord = rows.length === 1 ? 'closing' : 'closings'
  const dayWord = median === 1 ? 'day' : 'days'
  const redfinDayWord = redfin.days === 1 ? 'day' : 'days'
  return `The median for these ${rows.length} Franklin ${closingWord} since ${year} is ${medianLabel} ${dayWord} on market, compared with Redfin's Franklin median of ${redfin.days} ${redfinDayWord} as of ${redfin.asOf}.`
}

/**
 * The shared Franklin description calls the snapshot figure a median. On
 * this page that word contradicts the FAQ's Redfin median, so the seller
 * page labels 61 as an average. The stored description is unchanged.
 */
export function franklinSellerPageMarketDescription(
  description: string = suburbs['franklin-tn'].description,
): string {
  const hits = description.split(SOURCE_MEDIAN_LABEL).length - 1
  if (hits !== 1) {
    throw new Error('Franklin description no longer calls 61 a median days on market in one place')
  }
  return description.replace(SOURCE_MEDIAN_LABEL, PAGE_AVERAGE_LABEL)
}

/** Sits on the snapshot card. Names the average. Does not cite the median. */
export function franklinSnapshotDomNote(avgDaysOnMarket: number): string {
  if (!Number.isSafeInteger(avgDaysOnMarket) || avgDaysOnMarket < 0) {
    throw new Error(`bad Franklin average days on market ${avgDaysOnMarket}`)
  }
  return `This snapshot's ${avgDaysOnMarket} days on market is an average.`
}
