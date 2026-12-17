import type { Metadata } from 'next'
import Link from 'next/link'
import QuietLink from '@/components/QuietLink'
import { notFound } from 'next/navigation'
import { getSuburb, getAllSuburbSlugs, getSuburbSlugForListing, citywideStatsCitation, marketStatsLastUpdated, suburbCityGeo, yoyColor, type Suburb } from '@/lib/suburbs'
import { listings } from '@/lib/public-listings'
import { schools } from '@/lib/schools'
import ListingCard from '@/components/ListingCard'
import ReviewStrip from '@/components/ReviewStrip'
import { isAvailable } from '@/app/listings/page'
import { getNeighborhoodsByCitySlug } from '@/lib/neighborhoods'
import { linkifyNeighborhoods } from '@/lib/linkify-neighborhoods'
import { isFranklinBuyerPageReview, reviews, reviewStats } from '@/lib/reviews'
import { AGENT_SAME_AS } from '@/lib/agent-profile'
import SuburbLeadForm from '@/components/SuburbLeadForm'
import TrackedTelLink from '@/components/TrackedTelLink'
import GnarRegionalSnapshot from '@/components/GnarRegionalSnapshot'
import FranklinWhoToHire from '@/components/FranklinWhoToHire'
import FranklinBuyerSales from '@/components/FranklinBuyerSales'
import {
  franklinSellerListingsItemList,
  recentFranklinSellerListings,
} from '@/lib/franklin-seller-listings'
import ByTheNumbers from '@/components/ByTheNumbers'
import { showsGnarRegionalSnapshot } from '@/lib/market-snapshot'
import { byTheNumbersDataset, byTheNumbersForBuySlug } from '@/lib/by-the-numbers'
import { cashOfferPath } from '@/lib/cash-offer-cities'
import { closingGroupsForSuburb } from '@/lib/closings'
import BrentwoodBuyerSales from '@/components/BrentwoodBuyerSales'
import {
  brentwoodSellerListingsItemList,
  recentBrentwoodSellerListings,
} from '@/lib/brentwood-seller-listings'

type Props = {
  params: Promise<{ suburb: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  return getAllSuburbSlugs().map((slug) => ({ suburb: slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { suburb: slug } = await params
  const suburb = getSuburb(slug)
  if (!suburb) return {}

  return {
    title: `Homes for Sale in ${suburb.displayName} | Buyer's Agent`,
    description: `Looking to buy a home in ${suburb.displayName}? Joshua Fink at Compass knows every neighborhood, every school zone, and every listing. Median price ${suburb.medianPrice}. Free buyer consultation.`,
    keywords: [
      `homes for sale ${suburb.name} TN`,
      `buy a home in ${suburb.name}`,
      `${suburb.name} real estate agent`,
      `${suburb.name} buyer agent`,
      `${suburb.name} homes 2026`,
      `moving to ${suburb.name} Tennessee`,
      'Joshua Fink',
      'Compass Real Estate',
    ],
    alternates: { canonical: `https://www.joshuafink.com/buy/${slug}` },
    openGraph: {
      title: `Buy a Home in ${suburb.displayName} | Joshua Fink — Compass`,
      description: `Expert buyer representation in ${suburb.displayName}. Median price ${suburb.medianPrice}, ${suburb.avgDaysOnMarket} avg days on market. Get insider access with Joshua Fink at Compass.`,
      url: `https://www.joshuafink.com/buy/${slug}`,
      siteName: 'Joshua Fink Group',
      type: 'website',
    },
  }
}

export default async function BuySuburbPage({ params }: Props) {
  const { suburb: slug } = await params
  const suburb = getSuburb(slug)
  if (!suburb) notFound()

  const schemaOrg = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        // Freshness signal for crawlers/AI answer engines — no page-level
        // dateModified existed here before, unlike /market/[suburb], even
        // though the same verified suburb data (and its update date) backs
        // both templates.
        '@type': 'WebPage',
        '@id': `https://www.joshuafink.com/buy/${slug}#webpage`,
        url: `https://www.joshuafink.com/buy/${slug}`,
        name: `Homes for Sale in ${suburb.displayName} | Buyer's Agent`,
        dateModified: suburb.dataUpdatedAt ?? marketStatsLastUpdated,
        about: { '@id': `https://www.joshuafink.com/buy/${slug}#place` },
      },
      {
        '@type': 'RealEstateAgent',
        '@id': 'https://www.joshuafink.com/#agent',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '8119 Isabella Lane Suite 105',
          addressLocality: 'Brentwood',
          addressRegion: 'TN',
          postalCode: '37027',
          addressCountry: 'US',
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 36.0234,
          longitude: -86.7838,
        },
        areaServed: {
          '@type': 'City',
          name: suburb.schemaCity,
          addressRegion: suburb.schemaState,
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
      },
      {
        '@type': 'LocalBusiness',
        name: 'Joshua Fink Group — Compass Real Estate',
        url: `https://www.joshuafink.com/buy/${slug}`,
        telephone: '+16155512727',
        email: 'joshua@joshuafink.com',
        parentOrganization: { '@id': 'https://www.joshuafink.com/#agent' },
        address: {
          '@type': 'PostalAddress',
          streetAddress: '8119 Isabella Lane Suite 105',
          addressLocality: 'Brentwood',
          addressRegion: 'TN',
          postalCode: '37027',
          addressCountry: 'US',
        },
        areaServed: {
          '@type': 'City',
          name: suburb.schemaCity,
          addressRegion: suburb.schemaState,
          addressCountry: 'US',
        },
        priceRange: '$$$',
      },
      {
        '@type': 'Place',
        '@id': `https://www.joshuafink.com/buy/${slug}#place`,
        name: `${suburb.schemaCity}, ${suburb.schemaState}`,
        url: `https://www.joshuafink.com/buy/${slug}`,
        address: {
          '@type': 'PostalAddress',
          addressLocality: suburb.schemaCity,
          addressRegion: suburb.schemaState,
          addressCountry: 'US',
        },
        ...(suburbCityGeo[slug]
          ? {
              geo: {
                '@type': 'GeoCoordinates',
                latitude: suburbCityGeo[slug].latitude,
                longitude: suburbCityGeo[slug].longitude,
              },
            }
          : {}),
        containedInPlace: {
          '@type': 'AdministrativeArea',
          name: suburb.county,
          containedInPlace: {
            '@type': 'State',
            name: 'Tennessee',
          },
        },
      },
    ],
  }

  const whyBullets = suburb.buyerWhyBullets || suburb.whyBullets
  // Lead with a literal, extractable answer to the "who's a good agent in
  // [city]" question — the exact phrasing AI answer engines get asked
  // (see lib/geo-queries.ts) — before the suburb-specific buyer FAQs. Facts
  // reused verbatim from the published /about bio, not new claims.
  const agentFaq = {
    q: `Who is a top real estate agent in ${suburb.name}, TN?`,
    a: `Joshua Fink is an Affiliate Broker with Compass Real Estate who personally sells 40+ homes a year in Middle Tennessee, including ${suburb.name}. Licensed since 2008, he knows ${suburb.name}'s neighborhoods, school zones, and pricing in detail, and gives buyers early access to Compass Coming Soon and off-market listings. Call 615-551-2727 or visit joshuafink.com to start your ${suburb.name} home search.`,
  }
  const faqs = [agentFaq, ...(suburb.buyerFaqs || suburb.faqs)]
  const byTheNumbers = byTheNumbersForBuySlug(slug)
  const description = suburb.buyerDescription || suburb.description
  const cityGuides = getNeighborhoodsByCitySlug(slug)
  // Live homes Joshua has listed in this suburb (matched via city → slug). Only
  // rendered when there are matches, so the grid appears on suburbs where he
  // actually has inventory and stays hidden elsewhere. ListingCard badges status.
  const suburbListings = listings.filter((l) => getSuburbSlugForListing(l.city) === slug)
  // Split so the "Homes for Sale in {suburb}" H2 only covers genuinely-available
  // homes; under-contract inventory renders in its own labeled section. Mirrors
  // /listings' AVAILABLE_STATUSES so the H2 stays truthful for buyer-intent SEO.
  const availableSuburbListings = suburbListings.filter((l) => isAvailable(l.status))
  const underContractSuburbListings = suburbListings.filter((l) => !isAvailable(l.status))
  // Top-rated schools physically in this suburb, linked to their /homes-near
  // pages (internal-link equity + a top buyer concern). Hidden when none match.
  const suburbSchools = Object.values(schools).filter((s) => s.suburbSlug === slug)

  const nearbyByCity: Record<string, string[]> = {
    'franklin-tn': ['brentwood-tn', 'nolensville-tn', 'spring-hill-tn', 'thompsons-station-tn', 'nashville-tn'],
    'brentwood-tn': ['franklin-tn', 'nolensville-tn', 'nashville-tn', 'thompsons-station-tn', 'spring-hill-tn'],
    'spring-hill-tn': ['franklin-tn', 'thompsons-station-tn', 'columbia-tn', 'brentwood-tn', 'nolensville-tn'],
    'nolensville-tn': ['franklin-tn', 'brentwood-tn', 'nashville-tn', 'thompsons-station-tn', 'murfreesboro-tn'],
    'thompsons-station-tn': ['spring-hill-tn', 'franklin-tn', 'columbia-tn', 'brentwood-tn', 'nolensville-tn'],
    'nashville-tn': ['brentwood-tn', 'franklin-tn', 'mount-juliet-tn', 'hendersonville-tn', 'nolensville-tn', 'murfreesboro-tn'],
    'murfreesboro-tn': ['smyrna-tn', 'la-vergne-tn', 'nashville-tn', 'nolensville-tn', 'lebanon-tn'],
    'gallatin-tn': ['hendersonville-tn', 'lebanon-tn', 'mount-juliet-tn', 'nashville-tn', 'brentwood-tn'],
    'hendersonville-tn': ['gallatin-tn', 'mount-juliet-tn', 'nashville-tn', 'lebanon-tn', 'brentwood-tn'],
    'columbia-tn': ['spring-hill-tn', 'thompsons-station-tn', 'franklin-tn', 'brentwood-tn', 'murfreesboro-tn'],
    'mount-juliet-tn': ['lebanon-tn', 'hendersonville-tn', 'nashville-tn', 'gallatin-tn', 'murfreesboro-tn'],
    'lebanon-tn': ['mount-juliet-tn', 'gallatin-tn', 'hendersonville-tn', 'murfreesboro-tn', 'nashville-tn'],
    'smyrna-tn': ['la-vergne-tn', 'murfreesboro-tn', 'nashville-tn', 'mount-juliet-tn', 'nolensville-tn'],
    'la-vergne-tn': ['smyrna-tn', 'murfreesboro-tn', 'nashville-tn', 'mount-juliet-tn', 'nolensville-tn'],
  }
  const soldInCity = closingGroupsForSuburb(slug)
  // Seller-side Franklin closings only. Other buyer pages do not mount this list.
  const franklinSales = slug === 'franklin-tn' ? recentFranklinSellerListings() : null
  const nearbyCities: Suburb[] = (nearbyByCity[slug] ?? [])
    .map((s) => getSuburb(s))
    .filter((s): s is Suburb => Boolean(s))
  // Seller-side Brentwood closings only. Other buyer pages do not mount this list.
  const brentwoodSales = slug === 'brentwood-tn' ? recentBrentwoodSellerListings() : null

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [...faqs, ...(byTheNumbers?.answers ?? [])].map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrg) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {byTheNumbers ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(byTheNumbersDataset(byTheNumbers)) }}
        />
      ) : null}
      {brentwoodSales ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(brentwoodSellerListingsItemList(brentwoodSales, { includePrice: false })),
          }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.joshuafink.com' },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Listings',
                item: 'https://www.joshuafink.com/listings',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: `Buy in ${suburb.displayName}`,
                item: `https://www.joshuafink.com/buy/${suburb.slug}`,
              },
            ],
          }),
        }}
      />
      {franklinSales ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(franklinSellerListingsItemList(franklinSales, { includePrice: false })),
          }}
        />
      ) : null}

      <div className="bg-white">

        {/* Hero */}
        <div style={{ backgroundColor: '#0A1628' }} className="text-white py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: '#A0A0A0' }}>
              {suburb.county} · Middle Tennessee
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] max-w-4xl">
              Buy a Home in {suburb.name} —{' '}
              <span style={{ color: '#C41E3A' }}>Local Expert. Real Results.</span>
            </h1>
            <p className="text-lg mt-5 max-w-2xl leading-relaxed" style={{ color: '#A0A0A0' }}>
              Median home price in {suburb.displayName} is <strong className="text-white">{suburb.medianPrice}</strong> in
              2026. Homes sell in <strong className="text-white">{suburb.avgDaysOnMarket} days</strong> on average.
              Work with a buyer&apos;s agent who knows every neighborhood, every school zone, and how to win in this market.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <a
                href="#buyer-form"
                className="inline-block text-sm font-bold px-8 py-4 tracking-wide transition-colors text-center"
                style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
              >
                Start Your Home Search
              </a>
              <TrackedTelLink
                href="tel:6155512727"
                className="inline-block border text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                style={{ borderColor: '#FFFFFF' }}
                data-cta="buy-suburb-hero-call"
              >
                Call 615-551-2727
              </TrackedTelLink>
            </div>

            {/* Compact above-the-fold lead capture */}
            <div className="mt-10 max-w-xl bg-white p-6 sm:p-7">
              <p className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: '#A0A0A0' }}>
                Quick start — text Joshua
              </p>
              <p className="text-sm font-semibold text-black mb-4">
                He&apos;ll reply same-day with {suburb.name} listings that fit.
              </p>
              <SuburbLeadForm
                successTitle="Got it!"
                successMessage={
                  <>
                    Joshua will text you shortly with {suburb.name} listings. Or call{' '}
                    <TrackedTelLink href="tel:6155512727" className="text-black font-semibold underline" data-cta="buy-suburb-quickstart-success-call">615-551-2727</TrackedTelLink>.
                  </>
                }
                resetLabel="Send another"
              >
                <input type="hidden" name="lead_type" value="buyer" />
                <input type="hidden" name="suburb" value={suburb.name} />
                <input type="hidden" name="source" value="buy-hero-quick" />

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
                  {suburb.name} Insider Report — same-day reply
                </button>
                <p className="mt-2 text-[12px] text-[#7B7B7B]">Joshua replies same-day · no spam</p>
              </SuburbLeadForm>
            </div>
          </div>
        </div>

        {/* Buyer Inquiry Form */}
        <div id="buyer-form" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
            <div className="lg:col-span-2">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                Free Buyer Consultation
              </p>
              <h2 className="text-4xl font-black text-black tracking-tight leading-tight mb-6">
                Ready to Buy in {suburb.name}?
              </h2>
              <p className="text-[#6B6B6B] text-sm leading-relaxed mb-8">
                Tell Joshua what you&apos;re looking for and he&apos;ll reach out within a few hours with a personalized search strategy — real {suburb.name} listings, real numbers, no pressure.
              </p>
              <div className="space-y-5">
                <div className="border-l-2 pl-5" style={{ borderColor: '#C41E3A' }}>
                  <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-1">Phone</p>
                  <TrackedTelLink href="tel:6155512727" className="text-xl font-black text-black hover:underline" data-cta="buy-suburb-panel-call">615-551-2727</TrackedTelLink>
                </div>
                <div className="border-l-2 pl-5" style={{ borderColor: '#C41E3A' }}>
                  <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-1">Also Serving</p>
                  <p className="text-sm text-[#444]">Franklin · Brentwood · Spring Hill<br />Nolensville · Thompson&apos;s Station<br />&amp; all of Middle Tennessee</p>
                </div>
                <div className="border-l-2 pl-5" style={{ borderColor: '#C41E3A' }}>
                  <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mb-1">Explore</p>
                  <div className="space-y-1">
                    <Link href="/listings" className="block text-sm font-semibold text-black hover:underline">→ View active listings</Link>
                    <Link href={`/sell/${slug}`} className="block text-sm font-semibold text-black hover:underline">→ Selling in {suburb.name}?</Link>
                    <Link href={cashOfferPath(slug)} className="block text-sm font-semibold text-black hover:underline">→ Want a cash offer instead?</Link>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-6">
                Tell Joshua What You&apos;re Looking For
              </p>
              <SuburbLeadForm
                successTitle="Request Sent!"
                successMessage={
                  <>
                    Joshua will reach out same-day with {suburb.name} listings that fit. For anything urgent, call{' '}
                    <TrackedTelLink href="tel:6155512727" className="text-black font-semibold underline" data-cta="buy-suburb-success-call">615-551-2727</TrackedTelLink>.
                  </>
                }
                resetLabel="Submit Another"
              >
                <input type="hidden" name="lead_type" value="buyer" />
                <input type="hidden" name="suburb" value={suburb.name} />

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
                  <label htmlFor="email" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Email Address *</label>
                  <input type="email" id="email" name="email" required placeholder="you@example.com" autoComplete="email"
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div>
                    <label htmlFor="budget" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Budget</label>
                    <select id="budget" name="budget"
                      className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black bg-white focus:outline-none focus:border-black transition-colors">
                      <option value="">—</option>
                      <option>Under $300K</option>
                      <option>$300K–$450K</option>
                      <option>$450K–$600K</option>
                      <option>$600K–$800K</option>
                      <option>$800K–$1M</option>
                      <option>$1M+</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="bedrooms" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Bedrooms</label>
                    <select id="bedrooms" name="bedrooms"
                      className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black bg-white focus:outline-none focus:border-black transition-colors">
                      <option value="">—</option>
                      <option>2+</option><option>3+</option><option>4+</option><option>5+</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="timeline" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Timeline</label>
                    <select id="timeline" name="timeline"
                      className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black bg-white focus:outline-none focus:border-black transition-colors">
                      <option value="">—</option>
                      <option value="asap">ASAP</option>
                      <option value="1-3mo">1–3 months</option>
                      <option value="3-6mo">3–6 months</option>
                      <option value="6mo+">6+ months</option>
                      <option value="just-looking">Just exploring</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="pre_approved" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Pre-Approved?</label>
                  <select id="pre_approved" name="pre_approved"
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black bg-white focus:outline-none focus:border-black transition-colors">
                    <option value="">—</option>
                    <option value="yes">Yes, I have pre-approval</option>
                    <option value="in-progress">In progress</option>
                    <option value="cash">Paying cash</option>
                    <option value="no">Not yet</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="body" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">What Are You Looking For? (optional)</label>
                  <textarea id="body" name="body" rows={4}
                    placeholder={`Tell Joshua your must-haves — school zone, neighborhood, lot size, style. Anything helps.`}
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors resize-y" />
                </div>

                <p className="text-xs text-[#A0A0A0]">* Joshua responds same-day. No spam, no pressure.</p>

                <button type="submit"
                  className="w-full sm:w-auto text-white text-sm font-bold px-10 py-4 tracking-wide transition-colors"
                  style={{ backgroundColor: '#C41E3A' }}>
                  Start My {suburb.name} Home Search →
                </button>
              </SuburbLeadForm>
            </div>
          </div>
        </div>

        {/* Market Snapshot */}
        <div className="border-b border-[#E8E8E8] bg-[#F9F9F9]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mb-6">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase">
                {suburb.displayName} Market Snapshot · 2026
              </p>
              <p className="text-xs text-[#A0A0A0]">{citywideStatsCitation(suburb)}</p>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-3xl font-black text-black">{suburb.medianPrice}</p>
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mt-1">Median Sale Price</p>
              </div>
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-3xl font-black text-black">{suburb.avgDaysOnMarket}</p>
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mt-1">Avg. Days on Market</p>
              </div>
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-3xl font-black text-black">${suburb.pricePerSqft}</p>
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mt-1">Price Per Sq Ft</p>
              </div>
              <div className="bg-white p-6 border border-[#E8E8E8]">
                <p className="text-3xl font-black" style={{ color: yoyColor(suburb.yoyChange) }}>{suburb.yoyChange}</p>
                <p className="text-xs text-[#A0A0A0] uppercase tracking-widest font-semibold mt-1">YoY Price Change</p>
              </div>
            </div>
          </div>
        </div>

        {byTheNumbers ? <ByTheNumbers section={byTheNumbers} /> : null}

        {showsGnarRegionalSnapshot(slug) && (
          <GnarRegionalSnapshot cityName={suburb.name} />
        )}

        {slug === 'franklin-tn' && <FranklinWhoToHire />}

        {slug === 'franklin-tn' && (
          <div className="bg-[#F5F5F5] border-b border-[#E8E8E8]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">
                  Choosing a neighborhood
                </p>
                <h2 className="text-2xl font-black text-black tracking-tight mb-3">
                  Compare Franklin neighborhoods before you tour
                </h2>
                <p className="text-sm text-[#444] leading-relaxed">
                  This page is how to buy in Franklin. The neighborhood guide compares Westhaven, McKay&apos;s Mill, Fieldstone Farms, Berry Farms, The Highlands at Ladd Park, and Cool Springs, and it covers Franklin Special District, Williamson County Schools, city parks, commute, and the same citywide price.
                </p>
              </div>
              <Link
                href="/neighborhoods/franklin-tn"
                className="inline-block text-sm font-bold px-6 py-4 tracking-wide text-center shrink-0"
                style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
              >
                Franklin neighborhoods for families
              </Link>
            </div>
          </div>
        )}

        {/* About the Market */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                Buying in {suburb.name}
              </p>
              <h2 className="text-3xl font-black text-black tracking-tight mb-6">
                What Buyers Need to Know in 2026
              </h2>
              <p className="text-[#444] text-base leading-relaxed">{linkifyNeighborhoods(description, slug)}</p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Link
                  href="/listings"
                  className="inline-block border border-black text-black text-sm font-bold px-6 py-3 tracking-wide hover:bg-black hover:text-white transition-colors text-center"
                >
                  View Current Listings →
                </Link>
                <Link
                  href="/contact"
                  className="inline-block text-sm font-bold px-6 py-3 tracking-wide transition-colors text-center"
                  style={{ backgroundColor: '#0A1628', color: '#FFFFFF' }}
                >
                  Free Buyer Consultation
                </Link>
                {soldInCity.map((group) => (
                  <a
                    key={group.anchor}
                    href={`/sold#${group.anchor}`}
                    className="inline-block border border-black text-black text-sm font-bold px-6 py-3 tracking-wide hover:bg-black hover:text-white transition-colors text-center"
                  >
                    {`See homes Josh has sold in ${suburb.name} →`}
                  </a>
                ))}
              </div>
            </div>

            {/* Quick facts sidebar */}
            <div className="space-y-4">
              <div className="p-6" style={{ backgroundColor: '#0A1628' }}>
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-4">Quick Facts</p>
                <dl className="space-y-3">
                  <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                    <dt className="text-sm text-[#A0A0A0]">County</dt>
                    <dd className="text-sm font-semibold text-white">{suburb.county}</dd>
                  </div>
                  <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                    <dt className="text-sm text-[#A0A0A0]">Median Price</dt>
                    <dd className="text-sm font-semibold text-white">{suburb.medianPrice}</dd>
                  </div>
                  <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                    <dt className="text-sm text-[#A0A0A0]">Schools</dt>
                    <dd className="text-sm font-semibold text-white text-right">{suburb.schoolDistrict || 'See agent'}</dd>
                  </div>
                  {suburb.commuteNote && (
                    <div className="flex justify-between items-center border-b border-[#ffffff22] pb-3">
                      <dt className="text-sm text-[#A0A0A0]">Commute</dt>
                      <dd className="text-sm font-semibold text-white text-right">{suburb.commuteNote}</dd>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <dt className="text-sm text-[#A0A0A0]">YoY change</dt>
                    <dd className="text-sm font-bold" style={{ color: yoyColor(suburb.yoyChange, true) }}>{suburb.yoyChange} YoY</dd>
                  </div>
                </dl>
              </div>

              {suburb.topNeighborhoods && (
                <div className="border border-[#E8E8E8] p-6">
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">Top Neighborhoods</p>
                  <ul className="space-y-2">
                    {suburb.topNeighborhoods.map((n) => (
                      <li key={n} className="text-sm text-[#444] flex items-center gap-2">
                        <span style={{ color: '#C41E3A' }}>→</span> {linkifyNeighborhoods(n, slug)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="border border-[#E8E8E8] p-6">
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">Talk to Joshua</p>
                <TrackedTelLink href="tel:6155512727" className="block text-2xl font-black text-black hover:underline mb-1" data-cta="buy-suburb-sidebar-call">615-551-2727</TrackedTelLink>
                <a href="mailto:joshua@joshuafink.com" className="block text-sm text-[#444] hover:underline">joshua@joshuafink.com</a>
              </div>
            </div>
          </div>
        </div>

        {slug === 'franklin-tn' ? <FranklinBuyerSales /> : null}

        {/* Homes Joshua has for sale in this suburb (hidden when none match) */}
        {slug === 'brentwood-tn' ? <BrentwoodBuyerSales /> : null}
        {suburbListings.length > 0 && (
          <div className="bg-white border-t border-[#E8E8E8] py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              {availableSuburbListings.length > 0 && (
                <>
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    Available Now
                  </p>
                  <h2 className="text-3xl font-black text-black tracking-tight mb-3">
                    Homes for Sale in {suburb.name}
                  </h2>
                  <p className="text-[#6B6B6B] max-w-2xl mb-10">
                    {availableSuburbListings.length === 1
                      ? `A current listing Joshua represents in ${suburb.name}.`
                      : `Current listings Joshua represents in ${suburb.name}.`}{' '}
                    For off-market and Coming Soon homes that never hit the public sites,
                    ask Joshua directly using the form above.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableSuburbListings.map((listing) => (
                      <ListingCard key={listing.compassUrl} listing={listing} />
                    ))}
                  </div>
                </>
              )}
              {underContractSuburbListings.length > 0 && (
                <div className={availableSuburbListings.length > 0 ? 'mt-14' : ''}>
                  <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                    Under Contract
                  </p>
                  <h2 className={`${availableSuburbListings.length > 0 ? 'text-2xl' : 'text-3xl'} font-black text-black tracking-tight mb-3`}>
                    {suburb.name} Homes Under Contract
                  </h2>
                  <p className="text-[#6B6B6B] max-w-2xl mb-10">
                    {underContractSuburbListings.length === 1
                      ? `A recent ${suburb.name} listing Joshua has under contract.`
                      : `Recent ${suburb.name} listings Joshua has under contract.`}{' '}
                    Backup offers are sometimes accepted — ask Joshua for details or comparable homes coming to market.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {underContractSuburbListings.map((listing) => (
                      <ListingCard key={listing.compassUrl} listing={listing} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Top-rated schools in this suburb — internal links to /homes-near (hidden when none) */}
        {suburbSchools.length > 0 && (
          <div className="bg-neutral-50 border-t border-[#E8E8E8] py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                Schools
              </p>
              <h2 className="text-3xl font-black text-black tracking-tight mb-3">
                Top-Rated Schools in {suburb.name}
              </h2>
              <p className="text-[#6B6B6B] max-w-2xl mb-10">
                School zones drive both quality of life and resale value in {suburb.name}.
                Explore homes near each — with zoning notes, price ranges, and current listings.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {suburbSchools.map((school) => (
                  <QuietLink
                    key={school.slug}
                    href={`/homes-near/${school.slug}`}
                    className="group block border border-[#E8E8E8] rounded-2xl p-6 bg-white hover:border-black transition-colors"
                  >
                    <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">
                      {school.level} · {school.district}
                    </p>
                    <h3 className="text-lg font-black text-black tracking-tight mb-2 group-hover:underline underline-offset-4">
                      {school.name}
                    </h3>
                    <p className="text-sm text-[#6B6B6B] leading-relaxed">
                      {school.ratingNote}
                    </p>
                    <span className="mt-4 inline-flex text-sm font-semibold text-black">
                      Homes near {school.name} →
                    </span>
                  </QuietLink>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Neighborhood guides for this city */}
        {cityGuides.length > 0 && (
          <div className="bg-white border-t border-[#E8E8E8] py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                Neighborhood Guides
              </p>
              <h2 className="text-3xl font-black text-black tracking-tight mb-3">
                Explore {suburb.name} Neighborhoods
              </h2>
              <p className="text-[#6B6B6B] text-sm leading-relaxed max-w-3xl mb-10">
                Honest, in-depth guides to {suburb.name}&apos;s most-searched subdivisions —
                schools, HOA, amenities, home styles, and current price ranges. Live listings
                are served on Compass with Joshua as your attributed agent.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {cityGuides.map((g) => (
                  <QuietLink
                    key={g.slug}
                    href={`/neighborhoods/${g.slug}`}
                    className="block border border-[#E8E8E8] p-6 hover:border-black transition-colors bg-white"
                  >
                    <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-2">
                      {g.county}
                    </p>
                    <h3 className="text-xl font-black text-black mb-2">{g.name}</h3>
                    <p className="text-sm text-[#6B6B6B] leading-relaxed mb-4">{g.vibe}</p>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-black">{g.priceBand}</span>
                      <span className="text-[#A0A0A0]">Read guide →</span>
                    </div>
                  </QuietLink>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Why Joshua */}
        <div className="bg-[#F5F5F5] py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
              Why Work With Joshua in {suburb.name}
            </p>
            <h2 className="text-3xl font-black text-black tracking-tight mb-10">
              Your Unfair Advantage as a Buyer
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {whyBullets.map((bullet, i) => {
                const colonIdx = bullet.indexOf(':')
                const title = colonIdx > -1 ? bullet.slice(0, colonIdx).trim() : `Advantage ${i + 1}`
                const body = colonIdx > -1 ? bullet.slice(colonIdx + 1).trim() : bullet
                return (
                  <div key={i} className="bg-white p-8 border-t-4" style={{ borderColor: '#C41E3A' }}>
                    <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-black mb-4" style={{ backgroundColor: '#0A1628' }}>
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

        {/* Selling first? Two paths to free up your move */}
        <div className="bg-white border-t border-[#E8E8E8] py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
              Selling First?
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight mb-3">
              Two Paths to Free Up Your Move.
            </h2>
            <p className="text-[#6B6B6B] text-base max-w-2xl mb-12 leading-relaxed">
              Most {suburb.name} buyers are also selling something — a current home, an inherited
              property, a rental that no longer fits. How you sell that home shapes how fast you
              can close on the next one. Joshua runs both paths, and the conversation starts the
              same way.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border border-[#E8E8E8] p-8">
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                  Traditional Listing
                </p>
                <h3 className="text-2xl font-black text-black mb-3">List with Joshua</h3>
                <p className="text-sm text-[#6B6B6B] leading-relaxed mb-6">
                  MLS exposure, Compass-network promotion, professional photos, and the highest
                  expected net. Best when you can wait 2–6 weeks for top dollar — and you want
                  the proceeds working in your {suburb.name} offer.
                </p>
                <Link
                  href="/sell"
                  className="inline-block text-sm font-bold px-6 py-3 tracking-wide transition-colors text-center"
                  style={{ backgroundColor: '#0A1628', color: '#FFFFFF' }}
                >
                  Get My Free Valuation →
                </Link>
              </div>
              <div className="bg-white border border-[#E8E8E8] p-8">
                <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                  Cash Offer
                </p>
                <h3 className="text-2xl font-black text-black mb-3">Skip the Listing</h3>
                <p className="text-sm text-[#6B6B6B] leading-relaxed mb-6">
                  No showings, no repairs, no contingencies. Joshua taps a vetted investor network
                  for a written cash offer typically within 72 hours — useful for inherited homes,
                  out-of-state moves, or freeing up a non-contingent {suburb.name} offer.
                </p>
                <Link
                  href={cashOfferPath(slug)}
                  className="inline-block text-sm font-bold px-6 py-3 tracking-wide transition-colors text-center"
                  style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
                >
                  See Cash Offer Process →
                </Link>
              </div>
            </div>
            {slug === 'columbia-tn' ? (
              <p className="text-sm text-[#6B6B6B] leading-relaxed mt-8 max-w-2xl">
                If the house you need to sell is in Columbia, start with a{' '}
                <Link href="/cash-offer/columbia-tn" className="font-semibold text-black underline hover:no-underline">
                  cash offer in Columbia
                </Link>
                . You get a no-obligation number within 24 hours and can close in as little as 7 days.
              </p>
            ) : null}
            {slug === 'spring-hill-tn' ? (
              <p className="text-sm text-[#6B6B6B] leading-relaxed mt-8 max-w-2xl">
                Spring Hill straddles Williamson and Maury counties. If the house is in Columbia, you can{' '}
                <Link href="/cash-offer/columbia-tn" className="font-semibold text-black underline hover:no-underline">
                  sell your Columbia house for cash
                </Link>
                .
              </p>
            ) : null}
          </div>
        </div>

        {/* FAQ */}
        <div className="bg-[#F5F5F5] py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">Common Questions</p>
            <h2 className="text-3xl font-black text-black tracking-tight mb-10">
              Buying a Home in {suburb.name} — FAQ
            </h2>
            <div className="space-y-6">
              {faqs.map((faq, i) => (
                <div key={i} className="bg-white p-8 border-l-4" style={{ borderColor: '#0A1628' }}>
                  <h3 className="text-base font-black text-black mb-3">{faq.q}</h3>
                  <p className="text-sm text-[#6B6B6B] leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Also explore homes in nearby Middle TN cities */}
        {nearbyCities.length > 0 && (
          <div className="bg-white border-t border-[#E8E8E8] py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
              <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-3">
                Nearby Cities
              </p>
              <h2 className="text-3xl font-black text-black tracking-tight mb-3">
                Also Explore Homes in Nearby Middle TN Cities
              </h2>
              <p className="text-[#6B6B6B] text-sm leading-relaxed max-w-3xl mb-10">
                Joshua works the whole Middle Tennessee corridor. If you&apos;re weighing {suburb.name}{' '}
                against other commutes, school zones, or price points, here are buyer guides for the
                nearest sibling cities.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {nearbyCities.map((c) => (
                  <QuietLink
                    key={c.slug}
                    href={`/buy/${c.slug}`}
                    className="block border border-[#E8E8E8] p-5 hover:border-black transition-colors bg-white"
                  >
                    <p className="text-xs font-semibold tracking-widest text-[#A0A0A0] uppercase mb-1">
                      {c.county.split(' / ')[0]}
                    </p>
                    <h3 className="text-lg font-black text-black mb-2">{c.name}</h3>
                    <p className="text-xs text-[#6B6B6B] mb-3">Median {c.medianPrice}</p>
                    <span className="text-xs font-semibold text-black">Buyer guide →</span>
                  </QuietLink>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Nearby client reviews, same strip as /cash-offer/nashville-tn.
            AggregateRating already lives on the agent node above — the cash-offer
            city page does it the same way, and ReviewStrip itself emits no
            Review schema. */}
        {slug === 'franklin-tn' && (
          <ReviewStrip
            variant="light"
            limit={reviews.length}
            filter={isFranklinBuyerPageReview}
          />
        )}

        {/* Bottom CTA */}
        <div className="text-white py-16 px-4 sm:px-6 lg:px-8" style={{ backgroundColor: '#0A1628' }}>
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-black tracking-tight">Ready to find your {suburb.name} home?</h2>
              <p className="mt-2 text-sm" style={{ color: '#A0A0A0' }}>
                Free consultation. Local expertise. Joshua knows {suburb.name} better than anyone.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 shrink-0">
              <a href="#buyer-form"
                className="inline-block text-sm font-bold px-8 py-4 tracking-wide transition-colors text-center"
                style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}>
                Start My Search
              </a>
              <TrackedTelLink href="tel:6155512727"
                className="inline-block border border-white text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                data-cta="buy-suburb-final-cta-call">
                Call 615-551-2727
              </TrackedTelLink>
            </div>
          </div>
        </div>

      </div>
    </>
  )
}
