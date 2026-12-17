import type { Metadata } from 'next'
import Link from 'next/link'
import QuietLink from '@/components/QuietLink'
import { notFound } from 'next/navigation'
import {
  getNeighborhood,
  getAllNeighborhoodSlugs,
  getRelatedNeighborhoods,
} from '@/lib/neighborhoods'
import { getSuburb, getSuburbSlugForListing, citywideStatsCitation } from '@/lib/suburbs'
import { reviewStats } from '@/lib/reviews'
import { AGENT_SAME_AS } from '@/lib/agent-profile'
import { withUtm } from '@/lib/utm'
import SuburbLeadForm from '@/components/SuburbLeadForm'
import TrustBadges from '@/components/TrustBadges'
import ReviewStrip from '@/components/ReviewStrip'
import TrackedTelLink from '@/components/TrackedTelLink'
import ListingCard from '@/components/ListingCard'
import { listings } from '@/lib/public-listings'
import { isAvailable } from '@/app/listings/page'

const FRANKLIN_FAMILY_POST = '/blog/best-franklin-neighborhoods-for-families-2026'

/** Franklin family areas this post compares. Each already has a guide. */
const franklinFamilyPostSlugs = new Set([
  'westhaven-franklin-tn',
  'fieldstone-farms-franklin-tn',
  'mckays-mill-franklin-tn',
  'berry-farms-franklin-tn',
  'highlands-at-ladd-park-franklin-tn',
  'cool-springs-franklin-tn',
])

type Props = {
  params: Promise<{ slug: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  return getAllNeighborhoodSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const n = getNeighborhood(slug)
  if (!n) return {}

  return {
    title: n.metaTitle,
    description: n.metaDescription,
    keywords: [
      `${n.name} ${n.city} TN`,
      `${n.name} neighborhood`,
      `${n.name} ${n.city} homes`,
      `${n.name} ${n.city} real estate`,
      `${n.name} HOA`,
      `${n.name} schools`,
      `living in ${n.name}`,
      'Joshua Fink',
      'Compass Real Estate',
    ],
    alternates: {
      canonical: `https://www.joshuafink.com/neighborhoods/${n.slug}`,
    },
    openGraph: {
      title: n.metaTitle,
      description: n.metaDescription,
      url: `https://www.joshuafink.com/neighborhoods/${n.slug}`,
      siteName: 'Joshua Fink Group',
      type: 'article',
    },
  }
}

export default async function NeighborhoodPage({ params }: Props) {
  const { slug } = await params
  const n = getNeighborhood(slug)
  if (!n) notFound()

  const parentSuburb = getSuburb(n.citySlug)
  const compassUrl = withUtm(
    n.compassSearchUrl ||
      `https://www.compass.com/search/sale/cities/${encodeURIComponent(n.city)}/?keyword=${encodeURIComponent(n.name)}`,
    {
      source: 'joshuafink',
      medium: 'referral',
      campaign: 'neighborhood-guide',
      content: n.slug,
    }
  )
  const related = getRelatedNeighborhoods(n.slug, 6)

  // On-site inventory: the site's OWN active listings whose city maps to this
  // neighborhood's parent city. Reuses the same listing→suburb matcher as
  // ListingCard (getSuburbSlugForListing) so the grid, the internal
  // /listings/[slug] detail pages, and the /buy links can't drift apart. Empty
  // for cities with no current Joshua listings — in that case we render no grid
  // and fall back to the existing lead form / Compass hand-off below.
  const cityListings = listings.filter(
    (l) => getSuburbSlugForListing(l.city) === n.citySlug,
  )
  const hasCityListings = cityListings.length > 0
  // Split so the "Homes for Sale in {city}" H2 only covers genuinely-available
  // homes; under-contract inventory renders in its own labeled section. Mirrors
  // /listings' AVAILABLE_STATUSES so the H2 stays truthful for buyer-intent SEO.
  const availableCityListings = cityListings.filter((l) => isAvailable(l.status))
  const underContractCityListings = cityListings.filter((l) => !isAvailable(l.status))

  const placeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: `${n.name}, ${n.city}, ${n.schemaState}`,
    description: n.metaDescription,
    url: `https://www.joshuafink.com/neighborhoods/${n.slug}`,
    image: 'https://www.joshuafink.com/headshot.webp',
    address: {
      '@type': 'PostalAddress',
      addressLocality: n.schemaCity,
      addressRegion: n.schemaState,
      addressCountry: 'US',
    },
    ...(typeof n.latitude === 'number' && typeof n.longitude === 'number'
      ? {
          geo: {
            '@type': 'GeoCoordinates',
            latitude: n.latitude,
            longitude: n.longitude,
          },
          hasMap: `https://www.google.com/maps/search/?api=1&query=${n.latitude},${n.longitude}`,
        }
      : {}),
    containedInPlace: {
      '@type': 'City',
      name: n.schemaCity,
      addressRegion: n.schemaState,
    },
    provider: { '@id': 'https://www.joshuafink.com/#agent' },
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: n.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: { '@type': 'Answer', text: faq.a },
    })),
  }

  const agentSchema = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    '@id': 'https://www.joshuafink.com/#agent',
    areaServed: {
      '@type': 'City',
      name: n.schemaCity,
      addressRegion: n.schemaState,
      addressCountry: 'US',
    },
    sameAs: [...AGENT_SAME_AS],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: reviewStats.rating.toFixed(1),
      reviewCount: reviewStats.total,
      bestRating: '5',
      worstRating: '1',
    },
  }

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Joshua Fink Group — Compass Real Estate',
    url: `https://www.joshuafink.com/neighborhoods/${n.slug}`,
    telephone: '+16155512727',
    email: 'joshua@joshuafink.com',
    // Canonical Brentwood office NAP — must match app/layout.tsx and the
    // Google Business Profile so every neighborhood page reinforces the same
    // business location (map-pack eligibility).
    address: {
      '@type': 'PostalAddress',
      streetAddress: '8119 Isabella Lane Suite 105',
      addressLocality: 'Brentwood',
      addressRegion: 'TN',
      postalCode: '37027',
      addressCountry: 'US',
    },
    // Coordinates of the Brentwood office above — NOT the neighborhood's (those
    // belong on the Place node). A business node whose geo disagrees with its
    // own postal address reads as a NAP inconsistency. Same point /buy/[suburb]
    // publishes on its RealEstateAgent node.
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 36.0234,
      longitude: -86.7838,
    },
    areaServed: {
      '@type': 'City',
      name: n.schemaCity,
      addressRegion: n.schemaState,
      addressCountry: 'US',
    },
    priceRange: '$$$',
    description: `Top-rated real estate agent serving buyers and sellers in the ${n.name} neighborhood of ${n.city}, ${n.schemaState}. Local expertise, honest advice, proven results.`,
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.joshuafink.com' },
      { '@type': 'ListItem', position: 2, name: 'Neighborhoods', item: 'https://www.joshuafink.com/neighborhoods' },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${n.name}, ${n.city}`,
        item: `https://www.joshuafink.com/neighborhoods/${n.slug}`,
      },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(agentSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="bg-white">
        {/* Hero */}
        <div style={{ backgroundColor: '#0A1628' }} className="text-white py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: '#A0A0A0' }}>
              {n.county} · {n.city}, {n.schemaState}
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] max-w-4xl">
              {n.name} —{' '}
              <span style={{ color: '#C41E3A' }}>Neighborhood Guide for {n.city}, TN Buyers</span>
            </h1>
            <p className="text-lg mt-5 max-w-3xl leading-relaxed" style={{ color: '#A0A0A0' }}>
              {n.intro}
            </p>
            {n.slug === 'green-hills-nashville-tn' && (
              <p className="text-sm mt-4 max-w-3xl leading-relaxed" style={{ color: '#A0A0A0' }}>
                <Link href="/blog/living-in-green-hills-nashville-tn-guide" className="underline">
                  Living in Green Hills guide
                </Link>
                {' '}— the longer relocation write-up. Census, Redfin, and GNAR figures there are citywide or nine-county, not a Green Hills price.
              </p>
            )}
            {franklinFamilyPostSlugs.has(n.slug) && (
              <p className="text-sm mt-4 max-w-3xl leading-relaxed" style={{ color: '#A0A0A0' }}>
                <Link href={FRANKLIN_FAMILY_POST} className="underline">
                  Best Franklin neighborhoods for families (2026)
                </Link>
                {' '}— how {n.name} compares with the other Franklin family neighborhoods on this site. School names are the ones the guides already publish. Confirm the address before you write.
              </p>
            )}
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              {hasCityListings ? (
                <Link
                  href="#listings"
                  className="inline-block text-sm font-bold px-8 py-4 tracking-wide transition-colors text-center"
                  style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
                >
                  See {n.city} Homes for Sale →
                </Link>
              ) : (
                <Link
                  href="#contact"
                  className="inline-block text-sm font-bold px-8 py-4 tracking-wide transition-colors text-center"
                  style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
                >
                  Talk to Joshua
                </Link>
              )}
              {hasCityListings ? (
                <Link
                  href="#contact"
                  className="inline-block border text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                  style={{ borderColor: '#FFFFFF' }}
                >
                  Talk to Joshua
                </Link>
              ) : (
                <a
                  href={compassUrl}
                  target="_blank"
                  rel="noopener"
                  className="inline-block border text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                  style={{ borderColor: '#FFFFFF' }}
                >
                  See Live {n.name} Listings on Compass →
                </a>
              )}
            </div>
            {!hasCityListings && (
              <p className="mt-4 text-xs" style={{ color: '#7B7B7B' }}>
                Listings are served live from compass.com. Joshua Fink is your attributed agent on Compass.
              </p>
            )}

            {/* Trust signals — credentials and rating in view before the hero form */}
            <div className="mt-8">
              <TrustBadges variant="dark" />
            </div>

            {/* Compact above-the-fold lead capture — mirrors /buy/[suburb] hero form */}
            <div className="mt-10 max-w-xl bg-white p-6 sm:p-7 pb-20 md:pb-7">
              <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: '#A0A0A0' }}>
                Quick start — text Joshua
              </p>
              <p className="text-sm font-semibold text-black mb-4">
                He&apos;ll reply same-day with {n.name} insights and listings that fit.
              </p>
              <SuburbLeadForm
                successTitle="Got it!"
                successMessage={
                  <>
                    Joshua will text you shortly with {n.name} listings. Or call{' '}
                    <TrackedTelLink href="tel:6155512727" className="text-black font-semibold underline" data-cta="neighborhood-success-call">615-551-2727</TrackedTelLink>.
                  </>
                }
                resetLabel="Send another"
              >
                <input type="hidden" name="lead_type" value="buyer" />
                <input type="hidden" name="suburb" value={n.name} />
                <input type="hidden" name="source" value={`neighborhood-hero:${n.slug}`} />

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text" name="name" required placeholder="First name" autoComplete="given-name"
                    className="flex-1 border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors"
                  />
                  <input
                    type="tel" name="phone" required placeholder="615-555-0000" autoComplete="tel"
                    className="flex-1 border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full text-white text-sm font-bold px-6 py-3 tracking-wide transition-colors"
                  style={{ backgroundColor: '#C41E3A' }}
                >
                  {n.name} Insider Report — same-day reply
                </button>
                <p className="mt-2 text-[12px] text-[#7B7B7B]">Joshua replies same-day · no spam</p>
              </SuburbLeadForm>
            </div>
          </div>
        </div>

        {/* Snapshot strip */}
        <div className="border-b border-[#E8E8E8] bg-[#F9F9F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-6">
              {n.name} Quick Snapshot
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Price Range</p>
                <p className="text-xl font-black text-black">{n.priceBand}</p>
              </div>
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Built</p>
                <p className="text-xl font-black text-black">{n.buildYears}</p>
              </div>
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Vibe</p>
                <p className="text-sm font-semibold text-black leading-snug">{n.vibe}</p>
              </div>
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Parent City</p>
                <Link href={`/buy/${n.citySlug}`} className="text-xl font-black text-black hover:underline">
                  {n.city}, TN →
                </Link>
              </div>
            </div>

            {parentSuburb && (
              <>
                <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mt-10 mb-2">
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase">
                    {parentSuburb.displayName} Citywide Market — 2026
                  </p>
                  <p className="text-xs text-[#A0A0A0]">{citywideStatsCitation(parentSuburb)}</p>
                </div>
                <p className="text-sm text-[#6B6B6B] mb-6">
                  Citywide {parentSuburb.name} figures — not a {n.name} subdivision median. {n.name} sits within this market.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-white p-6 border border-[#E8E8E8]">
                    <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Citywide Median Price</p>
                    <p className="text-xl font-black text-black">{parentSuburb.medianPrice}</p>
                  </div>
                  <div className="bg-white p-6 border border-[#E8E8E8]">
                    <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Avg Days on Market</p>
                    <p className="text-xl font-black text-black">{parentSuburb.avgDaysOnMarket}</p>
                  </div>
                  <div className="bg-white p-6 border border-[#E8E8E8]">
                    <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">Price / Sq Ft</p>
                    <p className="text-xl font-black text-black">${parentSuburb.pricePerSqft}</p>
                  </div>
                  <div className="bg-white p-6 border border-[#E8E8E8]">
                    <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-2">YoY Change</p>
                    <p className="text-xl font-black text-black">{parentSuburb.yoyChange}</p>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* On-site inventory — keep high-intent buyers on joshuafink.com with the
            agent's OWN active listings (each ListingCard's primary click goes to
            the internal /listings/[slug] detail page) instead of bouncing them
            straight to Compass. Only rendered when we actually have matching
            listings; otherwise the lead form + Compass hand-off below stand in. */}
        {hasCityListings && (
          <div id="listings" className="bg-white border-b border-[#E8E8E8] py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              {availableCityListings.length > 0 && (
                <>
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    Available Now
                  </p>
                  <h2 className="text-3xl font-black text-black tracking-tight mb-3">
                    Homes for Sale in {n.city}, TN
                  </h2>
                  <p className="text-[#6B6B6B] text-sm leading-relaxed max-w-3xl mb-10">
                    {availableCityListings.length === 1 ? 'A current' : 'Current'} {n.city} {availableCityListings.length === 1 ? 'listing' : 'listings'} represented by
                    Joshua at Compass — view full details on-site, then reach out for a private showing.
                    Searching specifically in {n.name}? Text Joshua and he&apos;ll send matching homes as
                    they hit the market.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableCityListings.map((listing) => (
                      <ListingCard key={listing.compassUrl} listing={listing} />
                    ))}
                  </div>
                </>
              )}
              {underContractCityListings.length > 0 && (
                <div className={availableCityListings.length > 0 ? 'mt-14' : ''}>
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    Under Contract
                  </p>
                  <h2 className={`${availableCityListings.length > 0 ? 'text-2xl' : 'text-3xl'} font-black text-black tracking-tight mb-3`}>
                    {n.city} Homes Under Contract
                  </h2>
                  <p className="text-[#6B6B6B] text-sm leading-relaxed max-w-3xl mb-8">
                    {underContractCityListings.length === 1 ? 'A recent' : 'Recent'} {n.city} {underContractCityListings.length === 1 ? 'listing' : 'listings'} Joshua has under contract — backup offers are sometimes accepted. Ask Joshua about comparable homes coming to market in {n.name}.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {underContractCityListings.map((listing) => (
                      <ListingCard key={listing.compassUrl} listing={listing} />
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-10">
                <Link
                  href="/listings"
                  className="inline-block border border-black text-black text-sm font-bold px-6 py-3 tracking-wide hover:bg-black hover:text-white transition-colors text-center"
                >
                  View all active listings →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Compact top-of-page lead form — surfaces conversion before mobile scroll burden */}
        <div className="bg-white border-b border-[#E8E8E8] py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5">
              <div>
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">
                  Have a question about {n.name}?
                </p>
                <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
                  Get same-day answers from Joshua.
                </h2>
              </div>
              <TrackedTelLink
                href="tel:6155512727"
                className="text-sm font-semibold text-black hover:underline whitespace-nowrap"
                data-cta="neighborhood-inline-call"
              >
                Or call 615-551-2727
              </TrackedTelLink>
            </div>
            <SuburbLeadForm
              successTitle="Request Sent!"
              successMessage={
                <>
                  Joshua will reach out same-day with {n.name} insights. For anything urgent, call{' '}
                  <TrackedTelLink
                    href="tel:6155512727"
                    className="text-black font-semibold underline"
                    data-cta="neighborhood-success-call"
                  >
                    615-551-2727
                  </TrackedTelLink>.
                </>
              }
              resetLabel="Submit Another"
            >
              <input type="hidden" name="lead_type" value="buyer" />
              <input type="hidden" name="suburb" value={n.name} />
              <input type="hidden" name="source" value={`neighborhood-top:${n.slug}`} />

              <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3">
                <input type="text" name="name" required placeholder="Full name" aria-label="Full name" autoComplete="name"
                  className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
                <input type="tel" name="phone" required placeholder="Phone" aria-label="Phone" autoComplete="tel"
                  className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
                <button type="submit"
                  className="text-white text-sm font-bold px-6 py-3 tracking-wide transition-colors whitespace-nowrap"
                  style={{ backgroundColor: '#C41E3A' }}>
                  Talk to Joshua →
                </button>
              </div>
            </SuburbLeadForm>
          </div>
        </div>

        {/* Secondary-intent CTA — capture distressed / timeline-pressured seller
            traffic that finds these guides while researching their own area. */}
        <div className="bg-[#F5F1EA] border-b border-[#E8E8E8] py-10 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">
                {n.city} Homeowner?
              </p>
              <h2 className="text-xl sm:text-2xl font-black text-black tracking-tight">
                Need to sell fast? Get a cash offer for your {n.city} home.
              </h2>
              <p className="text-sm text-[#6B6B6B] mt-2">
                No showings, no repairs, close in as little as 7 days.
              </p>
            </div>
            <Link
              href={`/cash-offer/${n.citySlug}`}
              className="inline-block border border-black text-black text-sm font-bold px-6 py-3 tracking-wide hover:bg-black hover:text-white transition-colors whitespace-nowrap text-center"
              data-cta="neighborhood-cash-offer"
            >
              {n.citySlug === 'nashville-tn'
                ? 'We buy houses in Nashville →'
                : n.citySlug === 'columbia-tn'
                  ? 'Sell your house fast in Columbia, TN →'
                  : n.citySlug === 'spring-hill-tn'
                    ? 'Sell my house fast in Spring Hill →'
                    : n.citySlug === 'gallatin-tn'
                      ? 'Sell my house fast in Gallatin →'
                      : n.citySlug === 'franklin-tn'
                        ? 'We buy houses in Franklin →'
                        : n.citySlug === 'smyrna-tn'
                          ? 'Cash home buyers in Smyrna →'
                          : n.citySlug === 'nolensville-tn'
                            ? 'Sell my house fast in Nolensville →'
                            : n.citySlug === 'brentwood-tn'
                              ? 'Cash home buyers in Brentwood →'
                              : 'Get a cash offer →'}
            </Link>
          </div>
        </div>

        {/* About + sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                About {n.name}
              </p>
              <h2 className="text-3xl font-black text-black tracking-tight mb-6">
                What to Know About Living in {n.name}
              </h2>
              <p className="text-[#444] text-base leading-relaxed">{n.about}</p>
              {n.citySlug === 'columbia-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  If you already own in {n.name} and need a date more than a listing, you can{' '}
                  <Link href="/cash-offer/columbia-tn" className="text-black underline hover:no-underline">
                    sell your house fast in Columbia, TN
                  </Link>
                  . As-is, with a call back within 24 hours and a close in as little as 7 days.
                </p>
              ) : n.county === 'Maury County' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  This guide is filed under Maury County. If the house you need to sell is in Columbia, you can{' '}
                  <Link href="/cash-offer/columbia-tn" className="text-black underline hover:no-underline">
                    sell your Columbia house for cash
                  </Link>
                  . As-is, with a call back within 24 hours and a close in as little as 7 days.
                  {n.citySlug === 'spring-hill-tn' ? (
                    <>
                      {' '}If the address is Spring Hill rather than Columbia, see{' '}
                      <Link href="/cash-offer/spring-hill-tn" className="text-black underline hover:no-underline">
                        sell my house fast in Spring Hill
                      </Link>
                      .
                    </>
                  ) : null}
                </p>
              ) : n.citySlug === 'spring-hill-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  If you already own in {n.name} and want cash instead of a full-value listing, see{' '}
                  <Link href="/cash-offer/spring-hill-tn" className="text-black underline hover:no-underline">
                    sell my house fast in Spring Hill
                  </Link>
                  . The listing path is the{' '}
                  <Link href="/sell/spring-hill-tn" className="text-black underline hover:no-underline">
                    Spring Hill sell page
                  </Link>
                  .
                </p>
              ) : n.citySlug === 'gallatin-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  Need to sell in {n.name} without a listing? Cash home buyers cover Gallatin, including the lake:{' '}
                  <Link href="/cash-offer/gallatin-tn" className="text-black underline hover:no-underline">
                    sell my house fast in Gallatin
                  </Link>
                  .
                </p>
              ) : n.citySlug === 'franklin-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  An older or repair-heavy house in {n.name} does not have to be listed:{' '}
                  <Link href="/cash-offer/franklin-tn" className="text-black underline hover:no-underline">
                    we buy houses in Franklin
                  </Link>
                  .
                </p>
              ) : n.citySlug === 'smyrna-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  If you need to sell in {n.name} as-is, see{' '}
                  <Link href="/cash-offer/smyrna-tn" className="text-black underline hover:no-underline">
                    cash home buyers in Smyrna
                  </Link>
                  .
                </p>
              ) : n.citySlug === 'nolensville-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  If you need to sell in {n.name} without competing with new construction, see{' '}
                  <Link href="/cash-offer/nolensville-tn" className="text-black underline hover:no-underline">
                    sell my house fast in Nolensville
                  </Link>
                  .
                </p>
              ) : n.citySlug === 'brentwood-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  A dated house or an estate in {n.name} can take a cash offer:{' '}
                  <Link href="/cash-offer/brentwood-tn" className="text-black underline hover:no-underline">
                    cash home buyers in Brentwood
                  </Link>
                  .
                </p>
              ) : n.citySlug === 'nashville-tn' ? (
                <p className="text-[#444] text-base leading-relaxed mt-4">
                  If you already own in {n.name} and need to sell without a listing, see{' '}
                  <Link href="/cash-offer/nashville-tn" className="text-black underline hover:no-underline">
                    we buy houses in Nashville
                  </Link>
                  . As-is, with a call back within 24 hours and a close in as little as 7 days.
                </p>
              ) : null}

              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    Amenities
                  </p>
                  <ul className="space-y-2">
                    {n.amenities.map((a) => (
                      <li key={a} className="text-sm text-[#444] flex gap-2">
                        <span style={{ color: '#C41E3A' }}>→</span>
                        <span>{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    Common Home Styles
                  </p>
                  <ul className="space-y-2">
                    {n.homeStyles.map((s) => (
                      <li key={s} className="text-sm text-[#444] flex gap-2">
                        <span style={{ color: '#C41E3A' }}>→</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-10 bg-[#F9F9F9] border-l-4 p-6" style={{ borderColor: '#0A1628' }}>
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">Schools</p>
                <p className="text-sm text-[#444] leading-relaxed">{n.schoolNotes}</p>
              </div>

              <div className="mt-6 bg-[#F9F9F9] border-l-4 p-6" style={{ borderColor: '#0A1628' }}>
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">HOA</p>
                <p className="text-sm text-[#444] leading-relaxed">{n.hoa}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-6" style={{ backgroundColor: '#0A1628' }}>
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-4">
                  At a Glance
                </p>
                <dl className="space-y-3">
                  <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                    <dt className="text-sm text-[#A0A0A0]">City</dt>
                    <dd className="text-sm font-semibold text-white">{n.city}, {n.schemaState}</dd>
                  </div>
                  <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                    <dt className="text-sm text-[#A0A0A0]">County</dt>
                    <dd className="text-sm font-semibold text-white">{n.county}</dd>
                  </div>
                  <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                    <dt className="text-sm text-[#A0A0A0]">Price Range</dt>
                    <dd className="text-sm font-semibold text-white">{n.priceBand}</dd>
                  </div>
                  <div className="flex justify-between items-center">
                    <dt className="text-sm text-[#A0A0A0]">Built</dt>
                    <dd className="text-sm font-semibold text-white text-right">{n.buildYears}</dd>
                  </div>
                </dl>
              </div>

              <div className="border border-[#E8E8E8] p-6 bg-white">
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                  See Live Listings
                </p>
                <p className="text-sm text-[#444] leading-relaxed mb-4">
                  Active {n.name} listings are served on Compass with Joshua as your attributed agent.
                </p>
                <a
                  href={compassUrl}
                  target="_blank"
                  rel="noopener"
                  className="block text-center text-sm font-bold px-6 py-3 tracking-wide transition-colors"
                  style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
                >
                  View on Compass →
                </a>
              </div>

              <div className="border border-[#E8E8E8] p-6 bg-white">
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">Talk to Joshua</p>
                <TrackedTelLink
                  href="tel:6155512727"
                  className="block text-2xl font-black text-black hover:underline mb-1"
                  data-cta="neighborhood-panel-call"
                >
                  615-551-2727
                </TrackedTelLink>
                <TrackedTelLink
                  href="sms:+16155512727"
                  className="block text-sm font-semibold text-black hover:underline mb-1"
                  data-cta="neighborhood-panel-text"
                >
                  Text 615-551-2727
                </TrackedTelLink>
                <a href="mailto:joshua@joshuafink.com" className="block text-sm text-[#444] hover:underline">
                  joshua@joshuafink.com
                </a>
              </div>

              {parentSuburb && (
                <div className="border border-[#E8E8E8] p-6 bg-white">
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    More From {n.city}
                  </p>
                  <Link
                    href={`/buy/${n.citySlug}`}
                    className="block text-sm font-semibold text-black hover:underline mb-1"
                  >
                    → Buying a home in {n.city}
                  </Link>
                  <Link
                    href={`/sell/${n.citySlug}`}
                    className="block text-sm font-semibold text-black hover:underline"
                  >
                    → Selling in {n.city}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Social proof — same strip used on /buy, /sell and /cash-offer */}
        <ReviewStrip variant="light" limit={3} />

        {/* Mid-page lead form — surfaced after schools/HOA so engaged readers can convert without scrolling past the rest of the guide */}
        <div id="contact" className="bg-[#F9F9F9] border-y border-[#E8E8E8] py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto bg-white p-8 sm:p-10">
            <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-6">
              Get {n.name} Listings &amp; Local Advice
            </p>
            <SuburbLeadForm
              successTitle="Request Sent!"
              successMessage={
                <>
                  Joshua will reach out same-day with {n.name} insights and listings that fit. For anything urgent, call{' '}
                  <TrackedTelLink
                    href="tel:6155512727"
                    className="text-black font-semibold underline"
                    data-cta="neighborhood-midpage-success-call"
                  >
                    615-551-2727
                  </TrackedTelLink>.
                </>
              }
              resetLabel="Submit Another"
            >
              <input type="hidden" name="lead_type" value="buyer" />
              <input type="hidden" name="suburb" value={n.name} />
              <input type="hidden" name="source" value={`neighborhood-mid:${n.slug}`} />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="name" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Full Name *</label>
                  <input type="text" id="name" name="name" required placeholder="Jane Smith" autoComplete="name"
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Phone (optional — fastest reply)</label>
                  <input type="tel" id="phone" name="phone" placeholder="615-555-0000" autoComplete="tel"
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Email (optional)</label>
                <input type="email" id="email" name="email" placeholder="you@example.com" autoComplete="email"
                  className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
                <p className="mt-2 text-xs text-[#A0A0A0]">Phone or email — whichever you prefer.</p>
              </div>

              <div>
                <label htmlFor="body" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">What can Joshua help with? (optional)</label>
                <textarea id="body" name="body" rows={4}
                  placeholder={`Buying or selling in ${n.name}? Tell Joshua your must-haves — school zone, budget, timeline. Anything helps.`}
                  className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors resize-y" />
              </div>

              <p className="text-xs text-[#A0A0A0]">* Joshua responds same-day. No spam, no pressure.</p>

              <button type="submit"
                className="w-full sm:w-auto text-white text-sm font-bold px-10 py-4 tracking-wide transition-colors"
                style={{ backgroundColor: '#C41E3A' }}>
                Talk to Joshua About {n.name} →
              </button>
            </SuburbLeadForm>
          </div>
        </div>

        {/* Why Joshua */}
        <div className="bg-[#F5F5F5] py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
              Buying or Selling in {n.name}
            </p>
            <h2 className="text-3xl font-black text-black tracking-tight mb-10">
              Why Work With Joshua in {n.name}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {n.whyBullets.map((bullet, i) => {
                const colonIdx = bullet.indexOf(':')
                const title = colonIdx > -1 ? bullet.slice(0, colonIdx).trim() : `Reason ${i + 1}`
                const body = colonIdx > -1 ? bullet.slice(colonIdx + 1).trim() : bullet
                return (
                  <div key={i} className="bg-white p-8 border-t-4" style={{ borderColor: '#C41E3A' }}>
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-black mb-4"
                      style={{ backgroundColor: '#0A1628' }}
                    >
                      {i + 1}
                    </div>
                    <h3 className="text-base font-black text-black mb-3">{title}</h3>
                    <p className="text-sm text-[#6B6B6B] leading-relaxed">{body}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">Common Questions</p>
          <h2 className="text-3xl font-black text-black tracking-tight mb-10">
            {n.name} — Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {n.faqs.map((faq, i) => (
              <div key={i} className="bg-white p-8 border-l-4" style={{ borderColor: '#0A1628' }}>
                <h3 className="text-base font-black text-black mb-3">{faq.q}</h3>
                <p className="text-sm text-[#6B6B6B] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Related neighborhoods — internal cross-links between guide pages */}
        {related.length > 0 && (
          <div className="bg-white border-t border-neutral-200 py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                Compare With Other Communities
              </p>
              <h2 className="text-3xl font-black text-black tracking-tight mb-3">
                Other neighborhoods Joshua covers
              </h2>
              <p className="text-sm text-[#6B6B6B] max-w-2xl mb-10 leading-relaxed">
                Buyers looking at {n.name} often compare to these other Middle Tennessee
                communities. Each guide has the same depth — pricing, schools, HOA, and
                what the lifestyle actually feels like on the ground.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((r) => (
                  <QuietLink
                    key={r.slug}
                    href={`/neighborhoods/${r.slug}`}
                    className="group block bg-neutral-50 border border-neutral-200 p-6 transition-all duration-200 hover:bg-white hover:shadow-md hover:-translate-y-0.5"
                  >
                    <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">
                      {r.city}, {r.schemaState}
                    </p>
                    <h3 className="text-lg font-black text-black mb-2 group-hover:underline">
                      {r.name}
                    </h3>
                    <p className="text-xs text-[#6B6B6B] leading-relaxed mb-4">{r.vibe}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-black">{r.priceBand}</span>
                      <span className="text-[#A0A0A0] group-hover:text-black transition-colors">
                        Read guide →
                      </span>
                    </div>
                  </QuietLink>
                ))}
              </div>
              <div className="mt-10">
                <Link
                  href="/neighborhoods"
                  className="inline-block border border-black text-black text-sm font-bold px-6 py-3 tracking-wide hover:bg-black hover:text-white transition-colors"
                >
                  See all {n.city} neighborhoods →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Contact CTA */}
        <div className="text-white py-16 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#0A1628' }}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black tracking-tight">
                Thinking about {n.name}?
              </h2>
              <p className="mt-2 text-sm" style={{ color: '#A0A0A0' }}>
                Free consultation. Local Compass agent. Honest answers about {n.name} — pricing, schools, off-market opportunities.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 shrink-0">
              <a
                href={compassUrl}
                target="_blank"
                rel="noopener"
                className="inline-block text-sm font-bold px-8 py-4 tracking-wide transition-colors text-center"
                style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
              >
                See Live Listings →
              </a>
              <TrackedTelLink
                href="tel:6155512727"
                className="inline-block border border-white text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                data-cta="neighborhood-final-cta-call"
              >
                Call 615-551-2727
              </TrackedTelLink>
              <TrackedTelLink
                href="sms:+16155512727"
                className="inline-block border border-white text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                data-cta="neighborhood-final-cta-text"
              >
                Text 615-551-2727
              </TrackedTelLink>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
