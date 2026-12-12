import {
  formatMedianDays,
  medianDaysOnMarket,
  type CountySellerListing,
} from '@/lib/county-seller-listings'
import {
  brentwoodSellerListings,
  brentwoodSellerListingsItemList,
  brentwoodSellerListingsSummary,
  recentBrentwoodSellerListings,
} from '@/lib/brentwood-seller-listings'
import {
  columbiaSellerListings,
  columbiaSellerListingsItemList,
  columbiaSellerListingsSummary,
  recentColumbiaSellerListings,
} from '@/lib/columbia-seller-listings'
import {
  davidsonSellerListings,
  davidsonSellerListingsItemList,
  davidsonSellerListingsSummary,
  recentDavidsonSellerListings,
} from '@/lib/davidson-seller-listings'
import { franklinRedfinMedianDays } from '@/lib/franklin-seller-page-sales'
import {
  franklinSellerListings,
} from '@/lib/franklin-seller-listings'
import {
  rutherfordSellerListings,
  rutherfordSellerListingsItemList,
  rutherfordSellerListingsSummary,
} from '@/lib/rutherford-seller-listings'
import {
  smyrnaRutherfordSalesNote,
  smyrnaSellerListings,
  smyrnaSellerListingsItemList,
  smyrnaSellerListingsSummary,
  recentSmyrnaSellerListings,
} from '@/lib/smyrna-seller-listings'
import {
  recentSpringHillSellerListings,
  springHillNearbyColumbiaNote,
  springHillSellerListings,
  springHillSellerListingsItemList,
  springHillSellerListingsSummary,
} from '@/lib/spring-hill-seller-listings'
import {
  formatStatsDate,
  getSuburb,
  suburbStatsAsOf,
  type Suburb,
} from '@/lib/suburbs'

/**
 * Search titles and descriptions for /sell/<city>-tn.
 * Counts, medians, and citywide days on market come from the seller-listing
 * catalogs and lib/suburbs.ts. Franklin's Redfin median is the figure in the
 * seller FAQ (49), not the snapshot average (61).
 */

const DESCRIPTION_TAIL = 'Free valuation. Compass, licensed since 2008. Call 615-551-2727.'

const NO_SALES_CATALOG = new Set([
  'nolensville-tn',
  'thompsons-station-tn',
  'gallatin-tn',
  'hendersonville-tn',
  'mount-juliet-tn',
  'lebanon-tn',
])

export type SellCitySeo = {
  title: string
  description: string
}

export type SellCityAside = {
  text: string
  href: string
  label: string
}

export type SellCityItemList = {
  '@context': string
  '@type': string
  name: string
  numberOfItems: number
  itemListElement: readonly unknown[]
}

export type SellCitySalesProof = {
  slug: string
  county: string
  heading: string
  headingId: string
  sellHref: string
  cashOfferHref: string
  callCta: string
  rows: CountySellerListing[]
  summary: string
  total: number
  note: string
  aside?: SellCityAside
  itemList: SellCityItemList
}

function earliestYear(rows: readonly { closeDate: string }[]): string {
  if (rows.length === 0) throw new Error('no listings')
  return rows.map((row) => row.closeDate.slice(0, 4)).sort()[0]
}

function newestFirst<T extends { closeDate: string; street: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => b.closeDate.localeCompare(a.closeDate) || a.street.localeCompare(b.street))
}

function listingsInCity<T extends { city: string }>(rows: readonly T[], city: string): T[] {
  const picked = rows.filter((row) => row.city === city)
  if (picked.length === 0) throw new Error(`no ${city} seller listings`)
  return picked
}

function singleCityLead(
  listings: readonly CountySellerListing[],
  cityName: string,
  redfinDays: number,
): { hook: string; lead: string } {
  const median = formatMedianDays(medianDaysOnMarket(listings))
  const year = earliestYear(listings)
  return {
    hook: `${median}-Day Median`,
    lead: `${listings.length} ${cityName} listings since ${year} (median ${median} days) vs Redfin's ${redfinDays}-day ${cityName} median`,
  }
}

function salesLead(slug: string, suburb: Suburb): { hook: string; lead: string } | null {
  switch (slug) {
    case 'franklin-tn':
      // The snapshot's 61 is the average on this page. The FAQ holds the Redfin median.
      return singleCityLead(franklinSellerListings, 'Franklin', franklinRedfinMedianDays().days)
    case 'brentwood-tn':
      return singleCityLead(brentwoodSellerListings, 'Brentwood', suburb.avgDaysOnMarket)
    case 'columbia-tn':
      return singleCityLead(columbiaSellerListings, 'Columbia', suburb.avgDaysOnMarket)
    case 'nashville-tn':
      return singleCityLead(davidsonSellerListings, 'Nashville', suburb.avgDaysOnMarket)
    case 'spring-hill-tn':
      return singleCityLead(springHillSellerListings, 'Spring Hill', suburb.avgDaysOnMarket)
    case 'murfreesboro-tn':
      return singleCityLead(listingsInCity(rutherfordSellerListings, 'Murfreesboro'), 'Murfreesboro', suburb.avgDaysOnMarket)
    case 'la-vergne-tn':
      return singleCityLead(listingsInCity(smyrnaSellerListings, 'La Vergne'), 'La Vergne', suburb.avgDaysOnMarket)
    case 'smyrna-tn': {
      const smyrnaOnly = listingsInCity(smyrnaSellerListings, 'Smyrna')
      const laVergneOnly = listingsInCity(smyrnaSellerListings, 'La Vergne')
      const median = formatMedianDays(medianDaysOnMarket(smyrnaSellerListings))
      const year = earliestYear(smyrnaSellerListings)
      return {
        hook: `${smyrnaOnly.length} Smyrna Listings`,
        lead: `${smyrnaOnly.length} Smyrna and ${laVergneOnly.length} La Vergne listings since ${year} (median ${median} days) vs Redfin's ${suburb.avgDaysOnMarket}-day Smyrna median`,
      }
    }
    default:
      return null
  }
}

export function sellCityDocumentTitle(cityName: string, hook: string): string {
  return `Sell Your House in ${cityName} TN | ${hook} | Joshua Fink`
}

export function sellCitySeo(suburb: Suburb): SellCitySeo {
  const sales = salesLead(suburb.slug, suburb)
  if (sales) {
    return {
      title: sellCityDocumentTitle(suburb.name, sales.hook),
      description: `${sales.lead}. ${DESCRIPTION_TAIL}`,
    }
  }
  if (!NO_SALES_CATALOG.has(suburb.slug)) {
    throw new Error(`sell city ${suburb.slug} has no sales lead and is not a market-only page`)
  }
  return {
    title: sellCityDocumentTitle(suburb.name, `${suburb.medianPrice} Median`),
    description: `${suburb.name} median ${suburb.medianPrice}, ${suburb.avgDaysOnMarket} days on market (Redfin). 40+ homes a year in Middle Tennessee. Compass broker, licensed since 2008. Call 615-551-2727.`,
  }
}

function redfinBenchmark(place: string, suburb: Suburb): string {
  const dayWord = suburb.avgDaysOnMarket === 1 ? 'day' : 'days'
  const asOf = formatStatsDate(suburbStatsAsOf(suburb))
  return `Redfin's ${place} median is ${suburb.avgDaysOnMarket} ${dayWord} on market as of ${asOf}.`
}

function cityBlock(
  slug: string,
  county: string,
  cityName: string,
  rows: CountySellerListing[],
  summary: string,
  total: number,
  note: string,
  itemList: SellCitySalesProof['itemList'],
  aside?: SellCityAside,
): SellCitySalesProof {
  return {
    slug,
    county,
    heading: `Joshua's recent ${cityName} sales`,
    headingId: `${slug}-seller-page-sales`,
    sellHref: `/sell/${slug}`,
    cashOfferHref: `/cash-offer/${slug}`,
    callCta: `sell-${slug}-sales-call`,
    rows,
    summary,
    total,
    note,
    aside,
    itemList,
  }
}

const HIDDEN_PRICE = { includePrice: false as const }

/**
 * City sales proof for /sell pages other than Franklin. Franklin keeps
 * FranklinSellerPageSales. Returns null when the repo has no city rows —
 * those pages use the Redfin market proof instead of a borrowed count.
 */
export function sellCitySalesProof(slug: string): SellCitySalesProof | null {
  const suburb = getSuburb(slug)
  if (!suburb) return null

  switch (slug) {
    case 'brentwood-tn':
      return cityBlock(
        slug,
        'Brentwood',
        'Brentwood',
        recentBrentwoodSellerListings(),
        brentwoodSellerListingsSummary(),
        brentwoodSellerListings.length,
        redfinBenchmark('Brentwood', suburb),
        brentwoodSellerListingsItemList(recentBrentwoodSellerListings(), {
          ...HIDDEN_PRICE,
          name: "Homes I've sold in Brentwood",
        }),
      )
    case 'columbia-tn':
      return cityBlock(
        slug,
        'Columbia',
        'Columbia',
        recentColumbiaSellerListings(),
        columbiaSellerListingsSummary(),
        columbiaSellerListings.length,
        redfinBenchmark('Columbia', suburb),
        columbiaSellerListingsItemList(recentColumbiaSellerListings(), {
          ...HIDDEN_PRICE,
          name: "Homes I've sold in Columbia",
        }),
      )
    case 'nashville-tn':
      return cityBlock(
        slug,
        'Nashville',
        'Nashville',
        recentDavidsonSellerListings(),
        davidsonSellerListingsSummary(),
        davidsonSellerListings.length,
        redfinBenchmark('Nashville', suburb),
        davidsonSellerListingsItemList(recentDavidsonSellerListings(), {
          ...HIDDEN_PRICE,
          name: "Homes I've sold in Nashville",
        }),
      )
    case 'spring-hill-tn':
      return cityBlock(
        slug,
        'Spring Hill',
        'Spring Hill',
        recentSpringHillSellerListings(),
        springHillSellerListingsSummary(),
        springHillSellerListings.length,
        redfinBenchmark('Spring Hill', suburb),
        springHillSellerListingsItemList(recentSpringHillSellerListings(), {
          ...HIDDEN_PRICE,
          name: "Homes I've sold in Spring Hill",
        }),
        {
          text: springHillNearbyColumbiaNote(),
          href: '/sell/columbia-tn',
          label: 'See the Columbia listings',
        },
      )
    case 'smyrna-tn':
      return cityBlock(
        slug,
        'Smyrna and La Vergne',
        'Smyrna and La Vergne',
        recentSmyrnaSellerListings(),
        smyrnaSellerListingsSummary(),
        smyrnaSellerListings.length,
        redfinBenchmark('Smyrna', suburb),
        smyrnaSellerListingsItemList(recentSmyrnaSellerListings(), HIDDEN_PRICE),
        {
          text: smyrnaRutherfordSalesNote(),
          href: '/sell/murfreesboro-tn',
          label: 'See the Murfreesboro listings',
        },
      )
    case 'murfreesboro-tn': {
      const rows = newestFirst(listingsInCity(rutherfordSellerListings, 'Murfreesboro'))
      return cityBlock(
        slug,
        'Murfreesboro',
        'Murfreesboro',
        rows,
        rutherfordSellerListingsSummary(rows),
        rows.length,
        redfinBenchmark('Murfreesboro', suburb),
        rutherfordSellerListingsItemList(rows, {
          ...HIDDEN_PRICE,
          name: "Homes I've sold in Murfreesboro",
        }),
      )
    }
    case 'la-vergne-tn': {
      const rows = newestFirst(listingsInCity(smyrnaSellerListings, 'La Vergne'))
      return cityBlock(
        slug,
        'La Vergne',
        'La Vergne',
        rows,
        laVergneSummary(rows),
        rows.length,
        redfinBenchmark('La Vergne', suburb),
        smyrnaSellerListingsItemList(rows, {
          ...HIDDEN_PRICE,
          name: "Homes I've sold in La Vergne",
        }),
      )
    }
    default:
      return null
  }
}

/**
 * The Smyrna catalog summary always names both cities. La Vergne's page
 * uses the same sentence shape on the La Vergne rows only.
 */
function laVergneSummary(rows: readonly CountySellerListing[]): string {
  const year = earliestYear(rows)
  const median = medianDaysOnMarket(rows)
  const medianLabel = formatMedianDays(median)
  const listingWord = rows.length === 1 ? 'listing' : 'listings'
  const dayWord = median === 1 ? 'day' : 'days'
  return `I've closed ${rows.length} ${listingWord} in La Vergne since ${year}, with a median of ${medianLabel} ${dayWord} on market.`
}

export function sellCityMarketProofCopy(suburb: Suburb): { heading: string; body: string } {
  const asOf = formatStatsDate(suburbStatsAsOf(suburb))
  return {
    heading: `${suburb.name} market, and a Middle Tennessee listing record`,
    body:
      `${suburb.name} citywide median sale price is ${suburb.medianPrice}, with ${suburb.avgDaysOnMarket} days on market (Redfin, as of ${asOf}). ` +
      'Joshua Fink sells 40+ homes a year in Middle Tennessee. He is a Compass Affiliate Broker, licensed since 2008 (TREC #351484), at 8119 Isabella Lane Suite 105, Brentwood, TN 37027.',
  }
}

/** Every suburb is either Franklin's existing block, a city catalog, or market-only. */
export function sellCityProofKind(slug: string): 'franklin' | 'sales' | 'market' {
  if (!getSuburb(slug)) throw new Error(`unknown sell city ${slug}`)
  if (slug === 'franklin-tn') return 'franklin'
  if (sellCitySalesProof(slug)) return 'sales'
  if (!NO_SALES_CATALOG.has(slug)) throw new Error(`sell city ${slug} is not classified`)
  return 'market'
}
