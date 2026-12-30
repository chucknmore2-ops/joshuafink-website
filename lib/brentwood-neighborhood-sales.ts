import { closings, formatCloseMonthYear, type Closing } from './closings.ts'
import { getNeighborhoodsByCitySlug } from './neighborhoods.ts'

/**
 * Brentwood rows from the Tennessee closing file behind /sold and the
 * cash-offer proof lines. Public lines are the street, plus a subdivision
 * only when that closing row names one. House numbers, lot numbers, prices,
 * and client names stay off the page. Nothing here is typed in by hand.
 */
export type ClosingWithNeighborhood = Closing & {
  neighborhood?: string
  subdivision?: string
}

export type BrentwoodPublicSale = {
  street: string
  neighborhood?: string
  href?: string
  /** Street, or "street, neighborhood" when the closing row names one. */
  label: string
}

function normalizePlaceName(name: string): string {
  return name
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** Leading house number and a trailing lot or unit off. Street ordinals stay. */
export function closingStreetName(address: string): string {
  let street = address.trim().replace(/^\d+\s+/, '')
  street = street.replace(/\s+(?:Lot|Apt|Apartment|Unit|#)\s*\S+$/i, '').trim()
  if (!street) throw new Error(`no street in ${JSON.stringify(address)}`)
  if (/\d/.test(street.replace(/\d+(?:st|nd|rd|th)\b/gi, ''))) {
    throw new Error(`refusing to publish a house number from ${JSON.stringify(address)}`)
  }
  return street
}

function namedNeighborhood(row: ClosingWithNeighborhood): string | undefined {
  const neighborhood = row.neighborhood?.trim() ?? ''
  const subdivision = row.subdivision?.trim() ?? ''
  if (neighborhood && subdivision && neighborhood !== subdivision) {
    throw new Error(`${row.address} names both a neighborhood and a different subdivision`)
  }
  return neighborhood || subdivision || undefined
}

/** Brentwood neighborhood guide, and only when the name is that guide's name. */
export function brentwoodNeighborhoodHref(name: string): string | undefined {
  const key = normalizePlaceName(name)
  if (!key) return undefined
  const match = getNeighborhoodsByCitySlug('brentwood-tn').find(
    (neighborhood) => normalizePlaceName(neighborhood.name) === key,
  )
  return match ? `/neighborhoods/${match.slug}` : undefined
}

function publicLabel(street: string, neighborhood?: string): Pick<
  BrentwoodPublicSale,
  'neighborhood' | 'href' | 'label'
> {
  if (!neighborhood) return { label: street }
  const href = brentwoodNeighborhoodHref(neighborhood)
  const shown = href ? `[${neighborhood}](${href})` : neighborhood
  return { neighborhood, href, label: `${street}, ${shown}` }
}

/**
 * Every closed Brentwood, TN sale in the closing file, newest first.
 * A street is repeated when more than one closing is on it.
 */
export function brentwoodNeighborhoodSales(
  rows: readonly ClosingWithNeighborhood[] = closings,
): BrentwoodPublicSale[] {
  return rows
    .filter((row) => row.city === 'Brentwood' && row.state === 'TN' && row.status === 'Closed')
    .slice()
    .sort(
      (a, b) =>
        b.closeDate.localeCompare(a.closeDate) ||
        a.address.localeCompare(b.address) ||
        a.side.localeCompare(b.side),
    )
    .map((row) => {
      const street = closingStreetName(row.address)
      return { street, ...publicLabel(street, namedNeighborhood(row)) }
    })
}

export type BrentwoodCashOfferClosing = {
  street: string
  city: 'Brentwood'
  /** "Street, Brentwood" — street and city only. */
  label: string
}

function isPublicBrentwoodClosing(row: Closing): boolean {
  if (row.city !== 'Brentwood' || row.state !== 'TN' || row.status !== 'Closed') return false
  // Compass Private Exclusive. Must never appear on the site.
  if (/1419\s+Newhaven/i.test(row.address)) return false
  return true
}

/**
 * Closed Brentwood, TN sales for the cash-offer proof block.
 * Street and city only. House numbers, prices, and client names stay off.
 */
export function brentwoodCashOfferClosings(
  rows: readonly Closing[] = closings,
): BrentwoodCashOfferClosing[] {
  return rows
    .filter(isPublicBrentwoodClosing)
    .slice()
    .sort(
      (a, b) =>
        b.closeDate.localeCompare(a.closeDate) ||
        a.address.localeCompare(b.address) ||
        a.side.localeCompare(b.side),
    )
    .map((row) => {
      const street = closingStreetName(row.address)
      return { street, city: 'Brentwood', label: `${street}, Brentwood` }
    })
}

export function brentwoodNeighborhoodSalesMarkdown(
  rows: readonly ClosingWithNeighborhood[] = closings,
): string {
  const sales = brentwoodNeighborhoodSales(rows)
  if (sales.length === 0) throw new Error('no Brentwood, TN closings')
  const dated = rows
    .filter((row) => row.city === 'Brentwood' && row.state === 'TN' && row.status === 'Closed')
    .map((row) => row.closeDate)
    .sort()
  const earliest = formatCloseMonthYear(dated[0])
  const latest = formatCloseMonthYear(dated[dated.length - 1])
  const closingWord = sales.length === 1 ? 'closing' : 'closings'
  const named = sales.filter((sale) => sale.neighborhood).length
  const neighborhoodSentence =
    named === 0
      ? 'The file does not name a subdivision for these sales, so the street is all that is shown.'
      : named === sales.length
        ? 'When the closing row names a subdivision, it is shown after the street.'
        : 'A subdivision is shown only when that closing row names one. Otherwise the line is the street only.'
  return [
    '## Recent Brentwood sales',
    '',
    `These are the ${sales.length} Brentwood, TN ${closingWord} in Joshua Fink's Tennessee MLS record, ${earliest} through ${latest}. They come from the same file as the [Recent Closings](/sold) page. Each line is one closing. ${neighborhoodSentence} A street is listed again when more than one closing is on it.`,
    '',
    ...sales.map((sale) => `- ${sale.label}`),
  ].join('\n')
}
