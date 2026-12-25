import { closings, formatCloseMonthYear, type Closing } from './closings.ts'
import { closingStreetName } from './brentwood-neighborhood-sales.ts'

/**
 * Franklin rows from the Tennessee closing file behind /sold.
 * Public lines are the street and the city. House numbers, unit numbers,
 * prices, days on market, and client names stay off the page. The closing
 * file does not name Cool Springs or downtown Franklin, so those labels
 * are not inferred from a ZIP code or a street.
 */
export type FranklinPublicSale = {
  street: string
  city: 'Franklin'
  /** "Street, Franklin" — street and city only. */
  label: string
}

function franklinRows(rows: readonly Closing[]): Closing[] {
  return rows
    .filter((row) => row.city === 'Franklin' && row.state === 'TN' && row.status === 'Closed')
    .slice()
    .sort(
      (a, b) =>
        b.closeDate.localeCompare(a.closeDate) ||
        a.address.localeCompare(b.address) ||
        a.side.localeCompare(b.side),
    )
}

/**
 * Every closed Franklin, TN sale in the closing file, newest first.
 * A street is repeated when more than one closing is on it.
 */
export function franklinClosedSales(
  rows: readonly Closing[] = closings,
): FranklinPublicSale[] {
  return franklinRows(rows).map((row) => {
    const street = closingStreetName(row.address)
    return { street, city: 'Franklin', label: `${street}, Franklin` }
  })
}

export function franklinClosedSalesMarkdown(
  rows: readonly Closing[] = closings,
): string {
  const dated = franklinRows(rows)
  const sales = franklinClosedSales(rows)
  if (sales.length === 0) throw new Error('no Franklin, TN closings')
  const earliest = formatCloseMonthYear(dated[dated.length - 1].closeDate)
  const latest = formatCloseMonthYear(dated[0].closeDate)
  const closingWord = sales.length === 1 ? 'closing' : 'closings'
  return [
    '## Recent Franklin sales',
    '',
    `These are the ${sales.length} Franklin, TN ${closingWord} in Joshua Fink's Tennessee MLS record, ${earliest} through ${latest}. They come from the same file as the [Recent Closings](/sold) page. Each line is the street and the city. The file does not name Cool Springs or downtown Franklin for these sales, so the street is all that is shown. A street is listed again when more than one closing is on it.`,
    '',
    `The [Franklin buyer guide](/buy/franklin-tn), the [Franklin seller page](/sell/franklin-tn), and [how to choose a Franklin realtor](/best-realtor-franklin-tn) show the Franklin listings sold since 2024 from this same record, street and city only.`,
    '',
    ...sales.map((sale) => `- ${sale.label}`),
  ].join('\n')
}
