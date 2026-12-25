import type { Metadata } from 'next'
import { closings, formatCloseMonthYear } from '@/lib/closings'
import {
  formatMedianDays,
  medianDaysOnMarket,
  type CountySellerListing,
} from '@/lib/county-seller-listings'
import { franklinBuyerSideNote, franklinSellerListings, franklinSellerListingsItemList } from '@/lib/franklin-seller-listings'
import { franklinRedfinMedianDays, franklinSnapshotDomNote } from '@/lib/franklin-seller-page-sales'
import { brentwoodSellerListings, brentwoodSellerListingsItemList } from '@/lib/brentwood-seller-listings'
import { davidsonSellerListings, davidsonSellerListingsItemList } from '@/lib/davidson-seller-listings'
import { OFFICE_ADDRESS } from '@/lib/office'
import { reviewStats } from '@/lib/reviews'
import {
  formatStatsDate,
  getSuburb,
  marketStatsSource,
  suburbStatsAsOf,
  yoyMovement,
  type Suburb,
} from '@/lib/suburbs'

/**
 * How-to-choose pages for Franklin, Brentwood, and Nashville.
 * The bodies are written separately. Shared helpers only format
 * catalog counts, Redfin citations, and license facts.
 */

export const FRANKLIN_CHOOSE_PATH = '/best-realtor-franklin-tn'
export const BRENTWOOD_CHOOSE_PATH = '/best-realtor-brentwood-tn'
export const NASHVILLE_CHOOSE_PATH = '/best-realtor-nashville-tn'
export const CHOOSE_REALTOR_UPDATED = '2026-12-14'
export const NASHVILLE_CHOOSE_UPDATED = '2026-12-25'

const SITE = 'https://www.joshuafink.com'
const PHONE_DISPLAY = '615-551-2727'
const PHONE_TEL = 'tel:6155512727'
const ZILLOW_PROFILE = reviewStats.zillowUrl
const REDFIN_DOWNLOADS = 'https://www.redfin.com/news/data-center/downloads/'
const IONDOCS_BRENTWOOD_LIST = 'https://www.iondocs.com/agents/tennessee/top-real-estate-agents-brentwood-2026'

export type SourcedStat = {
  label: string
  value: string
  source: string
}

export type CredentialFact = {
  label: string
  value: string
  href?: string
  external?: boolean
}

export type InterviewQuestion = {
  question: string
  why: string
}

export type ProofRow = {
  street: string
  city: string
  closeDate: string
  soldLabel: string
  daysOnMarket: number
}

export type PageLink = {
  href: string
  title: string
  body: string
}

export type ChooseRealtorPageModel = {
  id: 'franklin' | 'brentwood' | 'nashville'
  path: string
  cityName: string
  metadata: Metadata
  breadcrumb: string
  eyebrow: string
  h1: string
  dek: string
  updatedLabel: string
  answer: readonly string[]
  credentialIntro: string
  credentials: readonly CredentialFact[]
  checklistHeading: string
  checklistIntro: string
  checklist: readonly InterviewQuestion[]
  marketHeading: string
  marketIntro: string
  marketStats: readonly SourcedStat[]
  marketNote: string
  marketHref: string
  redfinHref: string
  proofHeading: string
  proofIntro: string
  proofNote: string
  proofRows: readonly ProofRow[]
  proofCount: number
  proofMedianLabel: string
  proofSinceYear: string
  fitHeading: string
  fit: readonly string[]
  neighborhoods: readonly PageLink[]
  otherGuide: PageLink
  relatedGuides?: readonly PageLink[]
  pathsHeading: string
  pathsIntro: string
  paths: readonly PageLink[]
  faqs: readonly { q: string; a: string }[]
  formHeading: string
  formButton: string
  addressPlaceholder: string
  jsonLd: readonly Record<string, unknown>[]
}

function suburbOrThrow(slug: string): Suburb {
  const suburb = getSuburb(slug)
  if (!suburb) throw new Error(`missing suburb ${slug}`)
  return suburb
}

function requireSnippet(haystack: string, snippet: string, label: string) {
  if (!haystack.includes(snippet)) throw new Error(`${label} no longer includes ${JSON.stringify(snippet)}`)
}

function redfinSource(suburb: Suburb): string {
  if (!marketStatsSource) throw new Error('city stats have no named source')
  return `${marketStatsSource}, as of ${formatStatsDate(suburbStatsAsOf(suburb))}`
}

function newestFirst<T extends CountySellerListing>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => b.closeDate.localeCompare(a.closeDate) || a.street.localeCompare(b.street))
}

function proofFrom(rows: readonly CountySellerListing[]): {
  count: number
  sinceYear: string
  medianLabel: string
  table: ProofRow[]
} {
  if (rows.length === 0) throw new Error('no listings')
  const ordered = newestFirst(rows)
  const sinceYear = ordered.map((row) => row.closeDate.slice(0, 4)).sort()[0]
  return {
    count: ordered.length,
    sinceYear,
    medianLabel: formatMedianDays(medianDaysOnMarket(ordered)),
    table: ordered.map((row) => ({
      street: row.street,
      city: row.city,
      closeDate: row.closeDate,
      soldLabel: formatCloseMonthYear(row.closeDate),
      daysOnMarket: row.daysOnMarket,
    })),
  }
}

function streetList(rows: readonly ProofRow[]): string {
  const streets = rows.map((row) => row.street)
  const unique: string[] = []
  for (const street of streets) {
    if (!unique.includes(street)) unique.push(street)
  }
  if (unique.length === 1) return unique[0]
  return `${unique.slice(0, -1).join(', ')} and ${unique[unique.length - 1]}`
}

function credentialFacts(extra: CredentialFact[] = []): CredentialFact[] {
  if (reviewStats.total !== 218) {
    throw new Error(`Zillow review count changed (${reviewStats.total}); update the choose-realtor pages`)
  }
  return [
    { label: 'Brokerage and office', value: `Compass, ${OFFICE_ADDRESS}` },
    { label: 'License', value: 'Tennessee Affiliate Broker, TREC #351484, licensed since 2008' },
    {
      label: 'Experience on Zillow',
      value: '18 years',
      href: ZILLOW_PROFILE,
      external: true,
    },
    {
      label: 'Reviews on Zillow',
      value: `${reviewStats.total} team reviews`,
      href: ZILLOW_PROFILE,
      external: true,
    },
    { label: 'Pace', value: '40+ homes a year in Middle Tennessee' },
    { label: 'Phone', value: PHONE_DISPLAY, href: PHONE_TEL },
    ...extra,
  ]
}

function faqSchema(faqs: readonly { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  }
}

function breadcrumbSchema(path: string, name: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name, item: `${SITE}${path}` },
    ],
  }
}

function webPageSchema(path: string, title: string, description: string, updated = CHOOSE_REALTOR_UPDATED) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE}${path}#webpage`,
    url: `${SITE}${path}`,
    name: title,
    description,
    dateModified: updated,
    inLanguage: 'en-US',
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: ['#answer'],
    },
    isPartOf: { '@id': `${SITE}/#website` },
    about: { '@id': `${SITE}/#agent` },
  }
}

function franklinBuyerNote(): string {
  const note = franklinBuyerSideNote()
  const needle = 'where I represented the buyer'
  if (!note.includes(needle)) throw new Error('Franklin buyer-side note wording changed')
  return note.replace(needle, 'where Joshua Fink represented the buyer')
}

function metadataFor(path: string, title: string, description: string, keywords: string[]): Metadata {
  const url = `${SITE}${path}`
  return {
    title: { absolute: title },
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Joshua Fink Group',
      type: 'website',
    },
  }
}

export function franklinChooseRealtorPage(): ChooseRealtorPageModel {
  const suburb = suburbOrThrow('franklin-tn')
  requireSnippet(suburb.description, '83,454', 'Franklin description')
  requireSnippet(suburb.description, '90,226', 'Franklin description')
  requireSnippet(suburb.description, '8.0%', 'Franklin description')
  requireSnippet(suburb.description, 'seventh-most populous', 'Franklin description')
  const who = suburb.faqs.find((faq) => faq.q === 'Who should I hire in Franklin, TN?')
  if (!who) throw new Error('Franklin who-to-hire FAQ missing')
  requireSnippet(who.a, 'Centennial High corridor', 'Franklin who-to-hire FAQ')
  requireSnippet(who.a, 'Westhaven', 'Franklin who-to-hire FAQ')
  requireSnippet(who.a, 'Fieldstone Farms', 'Franklin who-to-hire FAQ')

  const proof = proofFrom(franklinSellerListings)
  const redfinDays = franklinRedfinMedianDays()
  const redfin = redfinSource(suburb)
  const title = 'How to Choose the Best Realtor in Franklin, TN | Joshua Fink'
  const description = `How to choose a Franklin, TN realtor: local listings, days on market, reviews, license, and brokerage. Joshua Fink's ${proof.count} Franklin listings since ${proof.sinceYear}, median ${proof.medianLabel} days. Call ${PHONE_DISPLAY}.`
  const path = FRANKLIN_CHOOSE_PATH
  const faqs = [
    {
      q: 'How do I choose the best realtor in Franklin, TN?',
      a: `Compare a Franklin listing record, days on market against Franklin's own median, recent reviews, an active Tennessee license, and the brokerage named on that license. Joshua Fink's Franklin seller catalog on this site is ${proof.count} traditional listings since ${proof.sinceYear}, with a median of ${proof.medianLabel} days on market. Redfin's Franklin median is ${redfinDays.days} days as of ${redfinDays.asOf}. He is a Compass Affiliate Broker, TREC #351484, licensed since 2008. Zillow lists ${reviewStats.total} team reviews and 18 years of experience. Interview him with the same five checks you use for every other Franklin agent.`,
    },
    {
      q: 'What should I ask before hiring a Franklin realtor?',
      a: `Ask which Franklin streets they have listed and the days on market on each. Ask whether the price comes from your street or from the citywide median of ${suburb.medianPrice}. Ask them to confirm the Williamson County school zone for the address before you agree on a number. Cool Springs generally sits in the Centennial High corridor, while Westhaven and Fieldstone Farms feed different schools. Then ask for the license number and the brokerage.`,
    },
    {
      q: 'How long does it take to sell a house in Franklin, TN?',
      a: `Redfin's median days on market for Franklin is ${redfinDays.days} days as of ${redfinDays.asOf}. The Franklin city snapshot on this site also stores ${suburb.avgDaysOnMarket} days, and the Franklin seller page labels that figure an average, so the two numbers are not the same stat. Joshua Fink's ${proof.count} Franklin listings since ${proof.sinceYear} have a median of ${proof.medianLabel} days on market. A single house can miss all three figures. Price, condition, and the subdivision decide it.`,
    },
    {
      q: 'What is Joshua Fink\'s Franklin listing record?',
      a: `The Franklin seller catalog on this site is ${proof.count} traditional listings since ${proof.sinceYear}: ${streetList(proof.table)}. Median days on market is ${proof.medianLabel}. The public record is street and city only. ${franklinBuyerNote()} Call ${PHONE_DISPLAY} for a valuation of a specific Franklin address.`,
    },
    {
      q: 'Where does Joshua Fink work in Franklin?',
      a: `His Compass office is ${OFFICE_ADDRESS}. Franklin is part of the Williamson County market he works, including Cool Springs (the mixed corridor of condos, townhomes, and houses near I-65 and the Galleria), Westhaven (the walkable master-planned community with a town center), and Fieldstone Farms (the established HOA subdivision with larger lots and mature trees). This site's Franklin guide lists the commute as ${suburb.commuteNote}. Ask how he covers the subdivision you are buying or selling, and set that answer next to the Franklin streets on this page.`,
    },
    {
      q: 'How do I get a Franklin home valuation?',
      a: `Use the form on this page or open the Franklin sell page for a free valuation and net sheet. If a listing timeline does not fit, the Franklin cash-offer page is the request for a direct offer. Buyers start with the Franklin buyer guide. Call or text ${PHONE_DISPLAY}.`,
    },
  ]

  if (faqs.length < 5 || faqs.length > 6) throw new Error('Franklin FAQ count')

  return {
    id: 'franklin',
    path,
    cityName: 'Franklin',
    metadata: metadataFor(path, title, description, [
      'best realtor in Franklin TN',
      'how to choose a realtor in Franklin TN',
      'Franklin TN real estate agent',
      'Joshua Fink Franklin',
      'Compass Real Estate Franklin TN',
    ]),
    breadcrumb: 'Choose a Franklin realtor',
    eyebrow: 'Franklin, TN · Williamson County',
    h1: 'How to choose the best realtor in Franklin, TN',
    dek: 'Franklin is a large, still-growing city with several different housing products. Hire from a Franklin listing record, not from a Williamson County slogan.',
    updatedLabel: formatStatsDate(CHOOSE_REALTOR_UPDATED),
    answer: [
      `To choose a realtor in Franklin, TN, compare five things: a Franklin listing record, days on market against the Franklin median, recent reviews, an active Tennessee license, and the brokerage on that license.`,
      `Joshua Fink is an Affiliate Broker with Compass, TREC #351484, licensed since 2008. Zillow lists ${reviewStats.total} team reviews and 18 years of experience for Joshua Fink Group. He sells 40+ homes a year in Middle Tennessee. In Franklin, this site's seller catalog shows ${proof.count} traditional listings since ${proof.sinceYear}, with a median of ${proof.medianLabel} days on market. Redfin's Franklin median is ${redfinDays.days} days as of ${redfinDays.asOf}. Set those figures beside any other agent you interview.`,
    ],
    credentialIntro: 'The Franklin interview is about streets and school zones. These are the facts to put on the table for Joshua Fink before you talk about a price.',
    credentials: credentialFacts(),
    checklistHeading: 'Questions to ask a Franklin agent',
    checklistIntro: 'Use these in the first meeting. A useful answer names a street, a school zone, or a document. A speech about Middle Tennessee does not.',
    checklist: [
      {
        question: 'Which Franklin streets have you listed, and what was the days on market on each?',
        why: `The seller catalog on this site is ${proof.count} Franklin streets since ${proof.sinceYear}. Ask anyone you interview for their own list, in the same shape: street, city, and days on market.`,
      },
      {
        question: 'Are you pricing my street, or Franklin\'s median?',
        why: `Redfin's Franklin median sale price is ${suburb.medianPrice} as of ${formatStatsDate(suburbStatsAsOf(suburb))}. Cool Springs, Westhaven, and Fieldstone Farms do not trade as one product. The pricing meeting should name recent sales on your street.`,
      },
      {
        question: 'What Williamson County school zone is this address in?',
        why: 'Cool Springs generally sits in the Centennial High corridor. Westhaven and Fieldstone Farms feed different schools. Confirm the zone for the exact address before you write a price or an offer.',
      },
      {
        question: 'How will you market a Cool Springs condo differently from a Westhaven house?',
        why: 'Cool Springs is the mixed corridor of condos, townhomes, and single-family homes near I-65 and the Galleria. Westhaven is a walkable master-planned community with a town center. The buyer list, the photos, and the HOA packet are different jobs.',
      },
      {
        question: 'What does your Tennessee license say, and who is the broker?',
        why: `Joshua Fink's license is TREC #351484 and the brokerage is Compass, at ${OFFICE_ADDRESS}. Ask the same two facts of every agent you meet.`,
      },
    ],
    marketHeading: 'Franklin market snapshot',
    marketIntro: `Franklin is still adding residents, and the housing stock runs from Cool Springs condos to west-side subdivisions. The April 1, 2020 Census counted 83,454 residents. The U.S. Census Bureau estimates 90,226 as of July 1, 2025, 8.0% above the April 1, 2020 estimates base, which ranks Franklin the seventh-most populous city in Tennessee (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). The figures below are citywide. They are the backdrop for an interview, not the value of one house.`,
    marketStats: [
      { label: 'Median sale price', value: suburb.medianPrice, source: redfin },
      { label: 'Price per square foot', value: `$${suburb.pricePerSqft.toFixed(2)}`, source: redfin },
      { label: 'Sale price versus a year earlier', value: yoyMovement(suburb.yoyChange), source: redfin },
      {
        label: 'Median days on market',
        value: `${redfinDays.days} days`,
        source: `Redfin, as of ${redfinDays.asOf}. This is the median in the Franklin seller FAQ on this site.`,
      },
      {
        label: 'Snapshot days on market',
        value: `${suburb.avgDaysOnMarket} days, an average`,
        source: `${franklinSnapshotDomNote(suburb.avgDaysOnMarket)} The Franklin seller page uses that label so this figure is not read as the ${redfinDays.days}-day Redfin median.`,
      },
    ],
    marketNote: `Citywide sale price, price per square foot, and the year-over-year change are Redfin figures stored for Franklin (${redfin}). The ${redfinDays.days}-day median is the Redfin figure the Franklin seller FAQ states. The listing comparison further down uses that median.`,
    marketHref: '/market/franklin-tn',
    redfinHref: REDFIN_DOWNLOADS,
    proofHeading: 'Franklin listings in this site\'s seller catalog',
    proofIntro: `Joshua Fink's Franklin seller catalog is ${proof.count} traditional listings since ${proof.sinceYear}. The median for these closings is ${proof.medianLabel} days on market, compared with Redfin's Franklin median of ${redfinDays.days} days as of ${redfinDays.asOf}. These were listings he sold. Street and city only.`,
    proofNote: franklinBuyerNote(),
    proofRows: proof.table,
    proofCount: proof.count,
    proofMedianLabel: proof.medianLabel,
    proofSinceYear: proof.sinceYear,
    fitHeading: 'Where Joshua Fink fits if Franklin is the search',
    fit: [
      `He sells 40+ homes a year across Middle Tennessee. That pace is the regional record. The Franklin record on this page is the ${proof.count} listings since ${proof.sinceYear}, median ${proof.medianLabel} days on market. Use the smaller number when the house is in Franklin.`,
      `The office is Compass at ${OFFICE_ADDRESS}. Franklin work runs through Cool Springs, Westhaven, and Fieldstone Farms, which are linked below. Bring the checklist above to the call. The Franklin streets in the table are the proof he can put next to anyone else's list.`,
      `Brentwood is a different interview: a higher median, a flat Census estimate, and an office that sits inside that city. The Brentwood guide is separate for that reason.`,
    ],
    neighborhoods: [
      { href: '/neighborhoods/cool-springs-franklin-tn', title: 'Cool Springs', body: 'Condos, townhomes, and houses near I-65 and the Galleria.' },
      { href: '/neighborhoods/westhaven-franklin-tn', title: 'Westhaven', body: 'Walkable master-planned community with a town center.' },
      { href: '/neighborhoods/fieldstone-farms-franklin-tn', title: 'Fieldstone Farms', body: 'Established HOA subdivision with larger lots and mature trees.' },
      { href: '/neighborhoods/franklin-tn', title: 'All Franklin neighborhoods', body: 'The Franklin chooser, when the house is outside those three.' },
    ],
    otherGuide: {
      href: BRENTWOOD_CHOOSE_PATH,
      title: 'How to choose a realtor in Brentwood, TN',
      body: 'Brentwood is a different price level and a different Census story.',
    },
    relatedGuides: [
      {
        href: NASHVILLE_CHOOSE_PATH,
        title: 'How to choose a realtor in Nashville, TN',
        body: 'Nashville is Davidson County, and its listing record is a different set.',
      },
    ],
    pathsHeading: 'Franklin next steps',
    pathsIntro: 'The valuation, the buyer guide, and a cash offer are three different requests. Pick the one that matches the house.',
    paths: [
      {
        href: '/sell/franklin-tn',
        title: 'Sell a Franklin house',
        body: 'Free valuation and a net sheet, priced from comps rather than the citywide median alone.',
      },
      {
        href: '/buy/franklin-tn',
        title: 'Buy in Franklin',
        body: 'Neighborhoods, school zones, and what the citywide median leaves out about a specific street.',
      },
      {
        href: '/cash-offer/franklin-tn',
        title: 'Franklin cash offer',
        body: 'A direct offer when a listing timeline, showings, or repairs do not fit.',
      },
    ],
    faqs,
    formHeading: 'Ask for a Franklin valuation',
    formButton: 'Request a Franklin valuation',
    addressPlaceholder: 'Street, Franklin, TN',
    jsonLd: [
      webPageSchema(path, title, description),
      faqSchema(faqs),
      breadcrumbSchema(path, 'Choose a Franklin realtor'),
      franklinSellerListingsItemList(newestFirst(franklinSellerListings), {
        includePrice: false,
        name: 'Franklin listings Joshua Fink sold',
      }),
    ],
  }
}

function brentwoodRepeatNote(rows: readonly CountySellerListing[]): string {
  const counts = new Map<string, number>()
  for (const row of rows) counts.set(row.street, (counts.get(row.street) ?? 0) + 1)
  const repeated = Array.from(counts.entries())
    .filter(([, n]) => n > 1)
    .map(([street]) => street)
    .sort()
  if (repeated.join('|') !== 'Duncaster Cir|New Bristol Ln') {
    throw new Error(`Brentwood repeat streets changed: ${repeated.join(', ') || '(none)'}`)
  }
  return 'New Bristol Ln closed twice, and two different houses on Duncaster Cir closed. Both closings on each street stay in the count and in the median. The table shows street and city only.'
}

export function brentwoodChooseRealtorPage(): ChooseRealtorPageModel {
  const suburb = suburbOrThrow('brentwood-tn')
  requireSnippet(suburb.description, '45,373', 'Brentwood description')
  requireSnippet(suburb.description, '45,313', 'Brentwood description')
  requireSnippet(suburb.description, '-0.1%', 'Brentwood description')
  const franklin = suburbOrThrow('franklin-tn')

  const proof = proofFrom(brentwoodSellerListings)
  const redfin = redfinSource(suburb)
  const asOf = formatStatsDate(suburbStatsAsOf(suburb))
  const title = 'How to Choose the Best Realtor in Brentwood, TN | Joshua Fink'
  const description = `How to choose a Brentwood, TN realtor from local listings, days on market, reviews, and license. Joshua Fink's ${proof.count} Brentwood listings since ${proof.sinceYear}, median ${proof.medianLabel} days. Call ${PHONE_DISPLAY}.`
  const path = BRENTWOOD_CHOOSE_PATH
  const repeatNote = brentwoodRepeatNote(brentwoodSellerListings)
  const faqs = [
    {
      q: 'How do I choose the best realtor in Brentwood, TN?',
      a: `Ask for Brentwood listings with days on market, and set that median next to Brentwood's own figure. Then check recent reviews, the Tennessee license, and the brokerage. Joshua Fink's Brentwood seller catalog on this site is ${proof.count} traditional listings since ${proof.sinceYear}, median ${proof.medianLabel} days on market. Redfin's Brentwood median is ${suburb.avgDaysOnMarket} days as of ${asOf}. He is a Compass Affiliate Broker at ${OFFICE_ADDRESS}, TREC #351484, licensed since 2008. Zillow lists ${reviewStats.total} team reviews and 18 years of experience. Those are the facts to compare.`,
    },
    {
      q: 'What does a fifth-place ranking on the 2026 Brentwood list mean?',
      a: `iondocs publishes a 2026 Brentwood page that ranks individuals by sales volume on one list and teams on another, and it cites RealTrends Verified Rankings. On the individual list, Joshua Fink is fifth, with $22.03 million in volume and 42 transactions. The team list starts again at number one, so the two ranks are not one ladder. The street-level record on this site is the ${proof.count} Brentwood listings since ${proof.sinceYear}. Ask any agent which list, which year, and which closings sit under a rank.`,
    },
    {
      q: 'How long do Brentwood homes take to sell?',
      a: `Redfin's Brentwood median is ${suburb.avgDaysOnMarket} days on market as of ${asOf}. The citywide median sale price is ${suburb.medianPrice}, ${yoyMovement(suburb.yoyChange)} from a year earlier. Joshua Fink's ${proof.count} Brentwood listings since ${proof.sinceYear} have a median of ${proof.medianLabel} days on market. Those are different sets. A house priced from an old comp in Governors Club, Otter Creek, or Annandale can miss both numbers.`,
    },
    {
      q: 'Why do some Brentwood streets appear twice?',
      a: `${repeatNote} Dropping the second closing would make the median look tidier than the catalog is.`,
    },
    {
      q: 'How is hiring in Brentwood different from hiring in Franklin?',
      a: `Franklin's Redfin median sale price is ${franklin.medianPrice}, and the Census estimate shows that city still growing. Brentwood's median is ${suburb.medianPrice}, ${yoyMovement(suburb.yoyChange)} year over year, and the Census estimate is essentially flat: 45,373 residents on April 1, 2020, and 45,313 as of July 1, 2025, a change of -0.1% (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). Brentwood interviews turn on HOA documents and relocation buyers. The Franklin questions live on the Franklin guide. They do not transfer unchanged.`,
    },
    {
      q: 'How do I ask for a Brentwood valuation or a cash offer?',
      a: `Call or text ${PHONE_DISPLAY}, or send the form on this page. The Brentwood sell page is the full valuation. The Brentwood cash-offer page is the request when you want an offer without a listing. Buyers use the Brentwood buyer guide. The office is in Brentwood, at ${OFFICE_ADDRESS}.`,
    },
  ]

  if (faqs.length < 5 || faqs.length > 6) throw new Error('Brentwood FAQ count')

  return {
    id: 'brentwood',
    path,
    cityName: 'Brentwood',
    metadata: metadataFor(path, title, description, [
      'best realtor in Brentwood TN',
      'how to choose a realtor in Brentwood TN',
      'Brentwood TN real estate agent',
      'Joshua Fink Brentwood',
      'Compass Real Estate Brentwood TN',
    ]),
    breadcrumb: 'Choose a Brentwood realtor',
    eyebrow: 'Brentwood, TN · Williamson County',
    h1: 'How to choose the best realtor in Brentwood, TN',
    dek: 'Brentwood\'s median sits far above Franklin\'s, and the city is not adding people. Hire from Brentwood listings, a Brentwood days-on-market figure, and a license you can read.',
    updatedLabel: formatStatsDate(CHOOSE_REALTOR_UPDATED),
    answer: [
      `A Brentwood realtor should be able to show Brentwood listings. Ask for the streets, the days on market, and how that median compares with Brentwood's own. Then check reviews, the Tennessee license, and the brokerage.`,
      `Joshua Fink's office is Compass, ${OFFICE_ADDRESS}. He is an Affiliate Broker, TREC #351484, licensed since 2008. Zillow lists ${reviewStats.total} team reviews and 18 years of experience. The Brentwood seller catalog on this site has ${proof.count} traditional listings since ${proof.sinceYear}, median ${proof.medianLabel} days on market, against Redfin's Brentwood median of ${suburb.avgDaysOnMarket} days as of ${asOf}.`,
      `On a separate 2026 list, iondocs ranks Brentwood individuals by sales volume and ranks teams on their own list. The page cites RealTrends Verified Rankings. Joshua Fink is fifth among individuals, with $22.03 million in volume and 42 transactions. That count is not the ${proof.count} listings in the table below. Read the rank beside the streets, and ask every agent you interview to do the same with theirs.`,
    ],
    credentialIntro: 'Brentwood buyers and sellers are usually comparing a short list of agents who already work inside the city. Here is what this site can verify for Joshua Fink.',
    credentials: credentialFacts([
      {
        label: '2026 Brentwood individual-volume list',
        value: 'Fifth, $22.03 million, 42 transactions. Teams are ranked separately. iondocs, citing RealTrends Verified Rankings.',
        href: IONDOCS_BRENTWOOD_LIST,
        external: true,
      },
    ]),
    checklistHeading: 'Questions to ask a Brentwood agent',
    checklistIntro: 'Brentwood appointments go wrong when the agent answers with a Middle Tennessee average. These questions keep the conversation inside the city.',
    checklist: [
      {
        question: 'Which Brentwood streets have you sold, and what was the days on market, without folding in Franklin or Nashville?',
        why: `The median sale price here is ${suburb.medianPrice}. A Williamson County total will describe the wrong house. The catalog on this site is Brentwood only: ${proof.count} listings since ${proof.sinceYear}.`,
      },
      {
        question: 'The city median is down from a year ago. Which comps from this subdivision will you use?',
        why: `Redfin has Brentwood's sale price ${yoyMovement(suburb.yoyChange)} as of ${asOf}. Pricing from last spring's neighbor is how a listing at this level sits. Ask for closed sales inside the subdivision.`,
      },
      {
        question: 'Which HOA documents will you have before the first showing?',
        why: 'Governors Club, Otter Creek, Annandale, and The Laurels do not share one set of dues, reserves, or rental rules. Buyers at this price read the packet. Collecting it after the offer is late.',
      },
      {
        question: 'How do you reach relocation buyers before the listing is public?',
        why: 'Brentwood\'s population estimate is essentially flat, so a wave of new local households is not what is filling open houses. A lot of demand is someone transferring in. Ask how Coming Soon and the brokerage network are used, and what changes if you want the open market from day one.',
      },
      {
        question: 'If you quote a ranking, which list is it, and what does it leave out?',
        why: 'The iondocs 2026 Brentwood page ranks individuals by volume separately from teams and cites RealTrends Verified Rankings. Fifth on the individual list, at $22.03 million and 42 transactions, is one published count. Ask for the closings under the number.',
      },
    ],
    marketHeading: 'Brentwood market snapshot',
    marketIntro: `Brentwood is a smaller Williamson County city, and it is not growing its way into more listings. The April 1, 2020 Census counted 45,373 residents. The U.S. Census Bureau estimates 45,313 as of July 1, 2025, a change of -0.1% from the April 1, 2020 estimates base (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). The Compass office at ${OFFICE_ADDRESS} sits inside the city. The figures below are still citywide medians. A Governors Club sale and a house off a different street are not the same comp.`,
    marketStats: [
      { label: 'Median sale price', value: suburb.medianPrice, source: redfin },
      { label: 'Price per square foot', value: `$${suburb.pricePerSqft.toFixed(2)}`, source: redfin },
      { label: 'Sale price versus a year earlier', value: yoyMovement(suburb.yoyChange), source: redfin },
      { label: 'Median days on market', value: `${suburb.avgDaysOnMarket} days`, source: redfin },
    ],
    marketNote: `${redfin}. These are Redfin's Brentwood citywide medians, including ${suburb.avgDaysOnMarket} days on market. The listing median further down is Joshua Fink's Brentwood catalog, which is a different set.`,
    marketHref: '/market/brentwood-tn',
    redfinHref: REDFIN_DOWNLOADS,
    proofHeading: 'Brentwood listings in this site\'s seller catalog',
    proofIntro: `This catalog is ${proof.count} traditional Brentwood listings Joshua Fink sold since ${proof.sinceYear}. The median days on market is ${proof.medianLabel}, compared with Redfin's Brentwood median of ${suburb.avgDaysOnMarket} days as of ${asOf}. Every row is a Tennessee listing. Street and city only, with no prices.`,
    proofNote: repeatNote,
    proofRows: proof.table,
    proofCount: proof.count,
    proofMedianLabel: proof.medianLabel,
    proofSinceYear: proof.sinceYear,
    fitHeading: 'Where Joshua Fink fits if Brentwood is the search',
    fit: [
      `The office is already in Brentwood, at ${OFFICE_ADDRESS}. The listing proof for this city is the ${proof.count} seller-side closings since ${proof.sinceYear}, median ${proof.medianLabel} days. The iondocs individual-volume rank (fifth, $22.03 million, 42 transactions) is a separate published count. Keep them side by side instead of adding them together.`,
      `He sells 40+ homes a year in Middle Tennessee. That sentence covers more than Brentwood. When the house is in Governors Club, Witherspoon, Annandale, or The Laurels, ask about those streets and about the HOA packet, using the questions above.`,
      `Franklin's median and its growth rate describe a different city. If the house is there, use the Franklin guide rather than stretching these Brentwood numbers across the county line.`,
    ],
    neighborhoods: [
      { href: '/neighborhoods/governors-club-brentwood-tn', title: 'Governors Club', body: 'Gated community with its own HOA packet and a different buyer list than a non-gated street.' },
      { href: '/neighborhoods/witherspoon-brentwood-tn', title: 'Witherspoon', body: 'A Brentwood enclave where the subdivision, not the city median, sets the comp.' },
      { href: '/neighborhoods/annandale-brentwood-tn', title: 'Annandale', body: 'Newer construction relative to the older Brentwood streets, with its own dues and rules.' },
      { href: '/neighborhoods/the-laurels-brentwood-tn', title: 'The Laurels', body: 'Another HOA community. Read the packet before the first showing, not after the offer.' },
    ],
    otherGuide: {
      href: FRANKLIN_CHOOSE_PATH,
      title: 'How to choose a realtor in Franklin, TN',
      body: 'Franklin is a larger city, and its median is not Brentwood\'s.',
    },
    relatedGuides: [
      {
        href: NASHVILLE_CHOOSE_PATH,
        title: 'How to choose a realtor in Nashville, TN',
        body: 'Nashville is Davidson County, and its listing record is a different set.',
      },
    ],
    pathsHeading: 'Brentwood next steps',
    pathsIntro: 'A valuation, a buyer search, and a cash offer are different jobs. The city is the same. The paperwork is not.',
    paths: [
      {
        href: '/sell/brentwood-tn',
        title: 'Sell a Brentwood house',
        body: 'A valuation against recent subdivision sales, plus a net sheet, from the Compass office in Brentwood.',
      },
      {
        href: '/buy/brentwood-tn',
        title: 'Buy in Brentwood',
        body: 'The buyer guide for Governors Club, Otter Creek, Annandale, and the rest of the city.',
      },
      {
        href: '/cash-offer/brentwood-tn',
        title: 'Brentwood cash offer',
        body: 'A direct offer when you want to skip showings and a listing timeline.',
      },
    ],
    faqs,
    formHeading: 'Ask for a Brentwood valuation',
    formButton: 'Request a Brentwood valuation',
    addressPlaceholder: 'Street, Brentwood, TN',
    jsonLd: [
      webPageSchema(path, title, description),
      faqSchema(faqs),
      breadcrumbSchema(path, 'Choose a Brentwood realtor'),
      brentwoodSellerListingsItemList(newestFirst(brentwoodSellerListings), {
        includePrice: false,
        name: 'Brentwood listings Joshua Fink sold',
      }),
    ],
  }
}

function nashvilleStreet(address: string): string {
  return address.replace(/^\d+\s+/, '').replace(/\s+#\S+$/, '').trim()
}

function nashvilleBuyerNote(
  rows: readonly { address: string; city: string; side: string; closeDate: string }[] = closings,
): string {
  const buyer = rows
    .filter((row) => row.city === 'Nashville' && row.side === 'Represented buyer')
    .sort((a, b) => b.closeDate.localeCompare(a.closeDate) || a.address.localeCompare(b.address))
  if (buyer.length === 0) throw new Error('no buyer-side Nashville closings')
  const streets = buyer.map((row) => nashvilleStreet(row.address))
  const list =
    streets.length === 1
      ? streets[0]
      : `${streets.slice(0, -1).join(', ')} and ${streets[streets.length - 1]}`
  const closingWord = buyer.length === 1 ? 'closing' : 'closings'
  const stayWord = buyer.length === 1 ? 'That closing is' : 'Those closings are'
  return `The Tennessee closing file also has ${buyer.length} Nashville ${closingWord} where Joshua Fink represented the buyer (${list}). ${stayWord} not in this count or this median.`
}

function nashvilleRepeatNote(rows: readonly CountySellerListing[]): string {
  const counts = new Map<string, number>()
  for (const row of rows) counts.set(row.street, (counts.get(row.street) ?? 0) + 1)
  const repeated = Array.from(counts.entries())
    .filter(([, n]) => n > 1)
    .map(([street]) => street)
    .sort()
  if (repeated.join('|') !== 'Kimberly Dr|Leslie Ave|Neelys Bend Rd|Ray Ave') {
    throw new Error(`Nashville repeat streets changed: ${repeated.join(', ') || '(none)'}`)
  }
  return 'Kimberly Dr, Leslie Ave, Neelys Bend Rd, and Ray Ave each closed twice. Both closings on each street stay in the count and in the median. The table shows street and city only.'
}

export function nashvilleChooseRealtorPage(): ChooseRealtorPageModel {
  const suburb = suburbOrThrow('nashville-tn')
  requireSnippet(suburb.description, '715,884', 'Nashville description')
  requireSnippet(suburb.description, '745,904', 'Nashville description')
  requireSnippet(suburb.description, '4.2%', 'Nashville description')
  requireSnippet(suburb.description, 'East Nashville', 'Nashville description')
  requireSnippet(suburb.description, '12 South', 'Nashville description')
  requireSnippet(suburb.description, 'Germantown', 'Nashville description')
  requireSnippet(suburb.description, 'Gulch', 'Nashville description')
  const growing = suburb.faqs.find((faq) => faq.q === 'Is Nashville still growing?')
  if (!growing) throw new Error('Nashville growing FAQ missing')
  requireSnippet(growing.a, 'Davidson County', 'Nashville growing FAQ')

  const proof = proofFrom(davidsonSellerListings)
  const redfin = redfinSource(suburb)
  const asOf = formatStatsDate(suburbStatsAsOf(suburb))
  const title = 'How to Choose the Best Nashville, TN Realtor | Joshua Fink'
  const description = `How to choose a Nashville, TN realtor from listings, days on market, reviews, license. ${proof.count} Nashville listings since ${proof.sinceYear}, median ${proof.medianLabel} days. Call ${PHONE_DISPLAY}.`
  const path = NASHVILLE_CHOOSE_PATH
  const repeatNote = nashvilleRepeatNote(davidsonSellerListings)
  const buyerNote = nashvilleBuyerNote()
  const newestStreets = proof.table.slice(0, 6).map((row) => row.street)
  const newestList = `${newestStreets.slice(0, -1).join(', ')}, and ${newestStreets[newestStreets.length - 1]}`
  const faqs = [
    {
      q: 'How do I choose the best realtor in Nashville, TN?',
      a: `Ask for Nashville listings with days on market, then set that median next to Nashville's own figure. After that, check recent reviews, the Tennessee license, and the brokerage. Joshua Fink's Nashville seller catalog on this site is ${proof.count} traditional listings since ${proof.sinceYear}, median ${proof.medianLabel} days on market. Redfin's Nashville median is ${suburb.avgDaysOnMarket} days as of ${asOf}. He is a Compass Affiliate Broker, TREC #351484, licensed since 2008. Zillow lists ${reviewStats.total} team reviews and 18 years of experience. Interview him with those same checks.`,
    },
    {
      q: 'What should I ask a Nashville agent before I hire one?',
      a: `Ask which Nashville streets they have listed and the days on market on each. Ask whether the price comes from your street or from the citywide median of ${suburb.medianPrice}. Ask them to confirm Metro Nashville Public Schools zoning, plus any magnet, optional, or charter deadlines, for the exact address. East Nashville, 12 South, Germantown, and the Gulch do not trade as one product. Then ask for the license number and the brokerage.`,
    },
    {
      q: 'How long does it take to sell a house in Nashville, TN?',
      a: `Redfin's median days on market for Nashville is ${suburb.avgDaysOnMarket} days as of ${asOf}. The citywide median sale price is ${suburb.medianPrice}, ${yoyMovement(suburb.yoyChange)} from a year earlier. Joshua Fink's ${proof.count} Nashville listings since ${proof.sinceYear} have a median of ${proof.medianLabel} days on market. Those are different sets. A house priced from a Gulch condo or a 12 South bungalow can miss both numbers.`,
    },
    {
      q: 'What is Joshua Fink\'s Nashville listing record?',
      a: `The Nashville seller catalog on this site is ${proof.count} traditional listings since ${proof.sinceYear}. Median days on market is ${proof.medianLabel}. The newest streets in that catalog are ${newestList}. The public record is street and city only. ${repeatNote} ${buyerNote} Call ${PHONE_DISPLAY} for a valuation of a specific Nashville address.`,
    },
    {
      q: 'Where does Joshua Fink work in Nashville?',
      a: `His Compass office is ${OFFICE_ADDRESS}, in Brentwood. Nashville is the Davidson County market he works, including East Nashville (historic bungalows east of the Cumberland), 12 South (the walkable 12th Avenue South strip), Germantown (the historic district north of downtown), and Green Hills (the Hillsboro Pike neighborhood around the Mall at Green Hills). This site's Nashville guide lists the commute as ${suburb.commuteNote}. Ask how he covers the neighborhood you are buying or selling, and set that answer next to the Nashville streets on this page.`,
    },
    {
      q: 'How do I get a Nashville home valuation?',
      a: `Use the form on this page or open the Nashville sell page for a free valuation and net sheet. If a listing timeline does not fit, the Nashville cash-offer page is the request for a direct offer. Buyers start with the Nashville buyer guide. Call or text ${PHONE_DISPLAY}.`,
    },
  ]

  if (faqs.length < 5 || faqs.length > 6) throw new Error('Nashville FAQ count')
  if (description.length < 145 || description.length > 155) {
    throw new Error(`Nashville meta description length ${description.length}`)
  }
  if (title.length < 55 || title.length > 60) {
    throw new Error(`Nashville title length ${title.length}`)
  }

  return {
    id: 'nashville',
    path,
    cityName: 'Nashville',
    metadata: metadataFor(path, title, description, [
      'best realtor in Nashville TN',
      'how to choose a realtor in Nashville TN',
      'Nashville TN real estate agent',
      'Joshua Fink Nashville',
      'Compass Real Estate Nashville TN',
    ]),
    breadcrumb: 'Choose a Nashville realtor',
    eyebrow: 'Nashville, TN · Davidson County',
    h1: 'How to choose the best realtor in Nashville, TN',
    dek: 'Nashville is a large Davidson County city with several different housing products. Hire from a Nashville listing record, not from a Middle Tennessee slogan.',
    updatedLabel: formatStatsDate(NASHVILLE_CHOOSE_UPDATED),
    answer: [
      `To choose a realtor in Nashville, TN, compare five things: a Nashville listing record, days on market against the Nashville median, recent reviews, an active Tennessee license, and the brokerage on that license.`,
      `Joshua Fink is an Affiliate Broker with Compass, TREC #351484, licensed since 2008. Zillow lists ${reviewStats.total} team reviews and 18 years of experience for Joshua Fink Group. He sells 40+ homes a year in Middle Tennessee. In Nashville, this site's seller catalog shows ${proof.count} traditional listings since ${proof.sinceYear}, with a median of ${proof.medianLabel} days on market. Redfin's Nashville median is ${suburb.avgDaysOnMarket} days as of ${asOf}. Set those figures beside any other agent you interview.`,
    ],
    credentialIntro: 'The Nashville interview is about streets and neighborhoods. These are the facts to put on the table for Joshua Fink before you talk about a price.',
    credentials: credentialFacts(),
    checklistHeading: 'Questions to ask a Nashville agent',
    checklistIntro: 'Use these in the first meeting. A useful answer names a street, a neighborhood, or a school document. A speech about Middle Tennessee does not.',
    checklist: [
      {
        question: 'Which Nashville streets have you listed, and what was the days on market on each?',
        why: `The seller catalog on this site is ${proof.count} Nashville listings since ${proof.sinceYear}. Ask anyone you interview for their own list, in the same shape: street, city, and days on market.`,
      },
      {
        question: 'Are you pricing my street, or Nashville\'s median?',
        why: `Redfin's Nashville median sale price is ${suburb.medianPrice} as of ${asOf}. East Nashville, 12 South, Germantown, and the Gulch do not trade as one product. The pricing meeting should name recent sales on your street.`,
      },
      {
        question: 'What Metro Nashville school assignment is this address in?',
        why: 'Nashville uses Metro Nashville Public Schools, with zoned schools plus magnet, optional, and charter choices. Confirm the zone and any application deadlines for the exact address before you write a price or an offer.',
      },
      {
        question: 'How will you market a Gulch condo differently from an East Nashville bungalow?',
        why: 'The Gulch is condo and high-rise product with building-specific dues and rental rules. East Nashville is historic bungalows and infill east of the Cumberland, often without an HOA. The buyer list, the photos, and the documents are different jobs.',
      },
      {
        question: 'What does your Tennessee license say, and who is the broker?',
        why: `Joshua Fink's license is TREC #351484 and the brokerage is Compass, at ${OFFICE_ADDRESS}. Ask the same two facts of every agent you meet.`,
      },
    ],
    marketHeading: 'Nashville market snapshot',
    marketIntro: `Nashville is still adding residents, and the housing stock runs from Gulch condos to East Nashville bungalows. Davidson County's April 1, 2020 Census count was 715,884. The U.S. Census Bureau estimates 745,904 residents as of July 1, 2025, a 4.2% increase from the April 1, 2020 estimates base (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). The figures below are citywide. They are the backdrop for an interview, not the value of one house.`,
    marketStats: [
      { label: 'Median sale price', value: suburb.medianPrice, source: redfin },
      { label: 'Price per square foot', value: `$${suburb.pricePerSqft.toFixed(2)}`, source: redfin },
      { label: 'Sale price versus a year earlier', value: yoyMovement(suburb.yoyChange), source: redfin },
      { label: 'Median days on market', value: `${suburb.avgDaysOnMarket} days`, source: redfin },
    ],
    marketNote: `${redfin}. These are Redfin's Nashville citywide medians, including ${suburb.avgDaysOnMarket} days on market. The listing median further down is Joshua Fink's Nashville catalog, which is a different set.`,
    marketHref: '/market/nashville-tn',
    redfinHref: REDFIN_DOWNLOADS,
    proofHeading: 'Nashville listings in this site\'s seller catalog',
    proofIntro: `Joshua Fink's Nashville seller catalog is ${proof.count} traditional listings since ${proof.sinceYear}. The median for these closings is ${proof.medianLabel} days on market, compared with Redfin's Nashville median of ${suburb.avgDaysOnMarket} days as of ${asOf}. These were listings he sold. Street and city only.`,
    proofNote: `${repeatNote} ${buyerNote}`,
    proofRows: proof.table,
    proofCount: proof.count,
    proofMedianLabel: proof.medianLabel,
    proofSinceYear: proof.sinceYear,
    fitHeading: 'Where Joshua Fink fits if Nashville is the search',
    fit: [
      `He sells 40+ homes a year across Middle Tennessee. That pace is the regional record. The Nashville record on this page is the ${proof.count} listings since ${proof.sinceYear}, median ${proof.medianLabel} days on market. Use the smaller number when the house is in Nashville.`,
      `The office is Compass at ${OFFICE_ADDRESS}. Nashville work runs through East Nashville, 12 South, Germantown, and Green Hills, which are linked below. Bring the checklist above to the call. The Nashville streets in the table are the proof he can put next to anyone else's list.`,
      `Franklin and Brentwood are different interviews: Williamson County medians, different Census stories, and an office that sits in Brentwood. Those guides are separate for that reason.`,
    ],
    neighborhoods: [
      { href: '/neighborhoods/east-nashville-tn', title: 'East Nashville', body: 'Historic bungalows and infill east of the Cumberland, around Five Points.' },
      { href: '/neighborhoods/12-south-nashville-tn', title: '12 South', body: 'Walkable 12th Avenue South strip of bungalows, boutiques, and infill.' },
      { href: '/neighborhoods/germantown-nashville-tn', title: 'Germantown', body: 'Historic district north of downtown, with Victorians, townhomes, and condos.' },
      { href: '/neighborhoods/green-hills-nashville-tn', title: 'Green Hills', body: 'Established Hillsboro Pike neighborhood around the Mall at Green Hills.' },
    ],
    otherGuide: {
      href: FRANKLIN_CHOOSE_PATH,
      title: 'How to choose a realtor in Franklin, TN',
      body: 'Franklin is Williamson County, and its median is not Nashville\'s.',
    },
    relatedGuides: [
      {
        href: BRENTWOOD_CHOOSE_PATH,
        title: 'How to choose a realtor in Brentwood, TN',
        body: 'Brentwood is a higher median, and the office sits inside that city.',
      },
    ],
    pathsHeading: 'Nashville next steps',
    pathsIntro: 'The valuation, the buyer guide, and a cash offer are three different requests. Pick the one that matches the house.',
    paths: [
      {
        href: '/sell/nashville-tn',
        title: 'Sell a Nashville house',
        body: 'Free valuation and a net sheet, priced from comps rather than the citywide median alone.',
      },
      {
        href: '/buy/nashville-tn',
        title: 'Buy in Nashville',
        body: 'Neighborhoods, school assignment, and what the citywide median leaves out about a specific street.',
      },
      {
        href: '/cash-offer/nashville-tn',
        title: 'Nashville cash offer',
        body: 'A direct offer when a listing timeline, showings, or repairs do not fit.',
      },
    ],
    faqs,
    formHeading: 'Ask for a Nashville valuation',
    formButton: 'Request a Nashville valuation',
    addressPlaceholder: 'Street, Nashville, TN',
    jsonLd: [
      webPageSchema(path, title, description, NASHVILLE_CHOOSE_UPDATED),
      faqSchema(faqs),
      breadcrumbSchema(path, 'Choose a Nashville realtor'),
      davidsonSellerListingsItemList(newestFirst(davidsonSellerListings), {
        includePrice: false,
        name: 'Nashville listings Joshua Fink sold',
      }),
    ],
  }
}

export function chooseRealtorPages(): readonly ChooseRealtorPageModel[] {
  return [franklinChooseRealtorPage(), brentwoodChooseRealtorPage(), nashvilleChooseRealtorPage()]
}

/** Visible prose, for tests that lock the two pages apart. */
export function chooseRealtorProse(page: ChooseRealtorPageModel): string {
  return [
    ...page.answer,
    page.checklistIntro,
    ...page.checklist.flatMap((item) => [item.question, item.why]),
    page.marketIntro,
    page.marketNote,
    page.proofIntro,
    page.proofNote,
    ...page.fit,
    page.pathsIntro,
    ...page.paths.flatMap((link) => [link.title, link.body]),
    ...page.neighborhoods.flatMap((link) => [link.title, link.body]),
    page.otherGuide.title,
    page.otherGuide.body,
    ...(page.relatedGuides ?? []).flatMap((link) => [link.title, link.body]),
    ...page.faqs.flatMap((faq) => [faq.q, faq.a]),
  ].join('\n')
}
