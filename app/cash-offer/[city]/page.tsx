import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import CashOfferForm from '../CashOfferForm'
import TrustBadges from '@/components/TrustBadges'
import ReviewStrip from '@/components/ReviewStrip'
import TrackedTelLink from '@/components/TrackedTelLink'
import { buildBreadcrumbSchema } from '@/lib/breadcrumbs'
import {
  getCashOfferCity,
  getAllCashOfferCitySlugs,
  getCashOfferCityLinks,
  cashOfferContentLastUpdated,
  cashOfferSeo,
  faqSchemaAnswerText,
} from '@/lib/cash-offer-cities'
import ByTheNumbers from '@/components/ByTheNumbers'
import BrentwoodClosingsProof from '@/components/BrentwoodClosingsProof'
import BrentwoodSellerListings from '@/components/BrentwoodSellerListings'
import ColumbiaSellerListings from '@/components/ColumbiaSellerListings'
import DavidsonSellerListings from '@/components/DavidsonSellerListings'
import FranklinSellerListings from '@/components/FranklinSellerListings'
import RutherfordSellerListings from '@/components/RutherfordSellerListings'
import SmyrnaSellerListings from '@/components/SmyrnaSellerListings'
import SpringHillSellerListings from '@/components/SpringHillSellerListings'
import { byTheNumbersDataset, getByTheNumbers } from '@/lib/by-the-numbers'
import { getNeighborhoodsByCitySlug } from '@/lib/neighborhoods'
import { linkifyNeighborhoods } from '@/lib/linkify-neighborhoods'
import { reviews, reviewStats } from '@/lib/reviews'
import { CASH_OFFER_PHONE } from '@/lib/phone'
import { citywideStatsCitation, getSuburb } from '@/lib/suburbs'
import {
  formatBaths,
  formatCloseMonthYear,
  formatSoldPrice,
  formatSqft,
  tennesseeClosingsInCities,
} from '@/lib/closings'
import {
  recentBrentwoodSellerListings,
  brentwoodRealEstateAgentAreaServed,
  brentwoodSellerListingsItemList,
} from '@/lib/brentwood-seller-listings'
import {
  recentFranklinSellerListings,
  franklinRealEstateAgentAreaServed,
  franklinSellerListingsItemList,
} from '@/lib/franklin-seller-listings'
import {
  recentColumbiaSellerListings,
  columbiaRealEstateAgentAreaServed,
  columbiaSellerListingsItemList,
} from '@/lib/columbia-seller-listings'
import {
  recentDavidsonSellerListings,
  davidsonRealEstateAgentAreaServed,
  davidsonSellerListingsItemList,
  davidsonSellerListingsSummary,
} from '@/lib/davidson-seller-listings'
import {
  recentRutherfordSellerListings,
  rutherfordRealEstateAgentAreaServed,
  rutherfordSellerListingsItemList,
} from '@/lib/rutherford-seller-listings'
import {
  recentSmyrnaSellerListings,
  smyrnaRealEstateAgentAreaServed,
  smyrnaSellerListingsItemList,
} from '@/lib/smyrna-seller-listings'
import {
  recentSpringHillSellerListings,
  springHillRealEstateAgentAreaServed,
  springHillSellerListingsItemList,
} from '@/lib/spring-hill-seller-listings'

const SITE = 'https://www.joshuafink.com'

type Props = {
  params: Promise<{ city: string }>
}

export const dynamicParams = false

export async function generateStaticParams() {
  return getAllCashOfferCitySlugs().map((city) => ({ city }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city: slug } = await params
  const city = getCashOfferCity(slug)
  if (!city) return {}

  const url = `https://www.joshuafink.com/cash-offer/${slug}`
  const seo = cashOfferSeo(city)
  return {
    // Per-city absolute titles skip the layout suffix so the query and the
    // click hook fit in the snippet. Other cities keep the shared template.
    title: seo.absoluteTitle ? { absolute: seo.title } : seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: seo.ogTitle,
      description: seo.ogDescription,
      url,
      siteName: 'Joshua Fink Group',
      type: 'website',
    },
  }
}

const situations = [
  { icon: '🏚️', label: 'Behind on Payments' },
  { icon: '⚖️', label: 'Facing Foreclosure' },
  { icon: '🏠', label: 'Inherited a Property' },
  { icon: '💔', label: 'Going Through Divorce' },
  { icon: '📦', label: 'Need to Move Fast' },
  { icon: '🔧', label: 'Major Repairs Needed' },
  { icon: '👴', label: 'Downsizing' },
  { icon: '💼', label: 'Landlord Done with Tenants' },
]

const steps = [
  { num: '01', title: 'Tell Us About Your Home', body: 'Fill out the short form or call directly. Takes 60 seconds.' },
  { num: '02', title: 'Get Your Cash Offer', body: 'We review your property and call you within 24 hours with a fair, no-obligation cash offer.' },
  { num: '03', title: 'Pick Your Closing Date', body: 'Accept the offer and choose when to close — as fast as 7 days or on your own timeline.' },
  { num: '04', title: 'Get Paid', body: 'We handle all the paperwork. You walk away with cash. No fees, no commissions, no repairs.' },
]

// Evergreen FAQs shown on every city page after the city-specific ones.
const evergreenFaqs = [
  {
    q: 'Will I get full market value for my house?',
    a: 'An investor cash offer is typically 70–85% of after-repair market value. You trade a portion of retail price for speed, certainty, and zero repairs. If you want full market value and can wait 30–90 days, Joshua can also list your home traditionally — ask and he\'ll walk through both paths so you choose what fits.',
  },
  {
    q: 'Are there any fees or commissions?',
    a: 'Zero. No agent commissions, no closing costs, no hidden fees. The cash offer you receive is the amount you walk away with — Joshua covers all closing costs.',
  },
  {
    q: 'What if my house has liens, back taxes, or code violations?',
    a: 'Not a problem. The closing attorney handles title issues, back property taxes, IRS or HOA liens, code violations, and probate complications, coordinating payoffs and clearing title — you just show up and sign.',
  },
  {
    q: 'How is this different from Opendoor or a national iBuyer?',
    a: 'Joshua lives and works in Middle Tennessee, so the offer is based on real local comps, not a national algorithm — and there are no 5–14% service fees. You deal with a licensed Tennessee Affiliate Broker directly, and he buys homes with repairs, occupancy, or liens that iBuyers routinely decline.',
  },
]

export default async function CashOfferCityPage({ params }: Props) {
  const { city: slug } = await params
  const city = getCashOfferCity(slug)
  if (!city) notFound()

  const url = `https://www.joshuafink.com/cash-offer/${slug}`
  const seo = cashOfferSeo(city)
  const suburb = getSuburb(slug)
  const cityName = suburb?.name ?? 'Middle Tennessee'
  // Leads with a literal, extractable answer to "is there a real estate agent
  // who buys houses for cash in [city]?" — the exact phrasing AI answer
  // engines get asked (see lib/geo-queries.ts, ids cash-offer-franklin,
  // sell-fast-nashville). Mirrors the agentFaq pattern already used on
  // /buy/[suburb] and /sell/[suburb]. Facts reused verbatim from the
  // published /about bio, not new claims.
  const agentFaq = {
    q: `Is there a real estate agent who buys houses for cash in ${cityName}, TN?`,
    a: `Yes. Joshua Fink is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate who personally buys houses for cash in ${cityName}, in addition to representing traditional buyers and sellers. Licensed since 2008, with ${reviewStats.total}+ five-star reviews, he gives you a written cash offer and a traditional-listing estimate side by side, so you choose the path that fits — not a call-center algorithm. Call ${CASH_OFFER_PHONE.display} to get started.`,
  }
  const allFaqs = [agentFaq, ...city.faqs, ...evergreenFaqs]
  // Optional "fair cash offer" block (Nashville today). Rendered as its own
  // section, but folded into the one FAQPage below so the page never ships
  // two competing FAQPage entities.
  const fairOfferFaqs = city.fairOfferFaqs ?? []
  // City seller FAQ (Columbia today). Own visible section, same single FAQPage
  // as the fair-offer block and the shared questions — never a second entity.
  const sellerFaqs = city.sellerFaqs ?? []
  const byTheNumbers = slug === 'nashville-tn' ? getByTheNumbers('cash-offer-nashville-tn') : null
  const schemaFaqs = [...fairOfferFaqs, ...sellerFaqs, ...allFaqs, ...(byTheNumbers?.answers ?? [])]
  const guides = getNeighborhoodsByCitySlug(slug)
  // Columbia, Spring Hill, and Mount Pleasant rows from the same Tennessee
  // closing file as /sold. Other cities keep the Nashville proof block only.
  const mauryEdgeClosings =
    slug === 'columbia-tn'
      ? tennesseeClosingsInCities(['Columbia', 'Spring Hill', 'Mount Pleasant'])
      : []
  const mauryEdgeReviews =
    slug === 'columbia-tn'
      ? reviews.filter((review) =>
          /columbia, tn|maury county|spring hill, tn|mount pleasant/i.test(review.transaction),
        )
      : []
  const otherCities = getCashOfferCityLinks().filter((c) => c.slug !== slug)
  // Seller-side listings. Nashville shows Davidson (67 listings since 2021).
  // The Tennessee closing file's 49 Nashville rows are a different export and
  // are not restated here as a second total. Murfreesboro shows Rutherford.
  // Franklin shows its own six listings, not the Williamson County roundup.
  // Brentwood shows its own Williamson County rows. Columbia shows its Maury
  // County rows. Spring Hill shows only its four closings. Smyrna shows the
  // Smyrna and La Vergne closings, not the Murfreesboro rows. Other city
  // pages keep the single-city areaServed below.
  const davidsonRows = slug === 'nashville-tn' ? recentDavidsonSellerListings() : null
  const rutherfordRows = slug === 'murfreesboro-tn' ? recentRutherfordSellerListings() : null
  const franklinRows = slug === 'franklin-tn' ? recentFranklinSellerListings() : null
  const brentwoodRows = slug === 'brentwood-tn' ? recentBrentwoodSellerListings() : null
  const columbiaRows = slug === 'columbia-tn' ? recentColumbiaSellerListings() : null
  const springHillRows = slug === 'spring-hill-tn' ? recentSpringHillSellerListings() : null
  const smyrnaRows = slug === 'smyrna-tn' ? recentSmyrnaSellerListings() : null

  const breadcrumb = buildBreadcrumbSchema([
    { name: 'Home', href: '/' },
    { name: 'Cash Offer', href: '/cash-offer' },
    { name: city.displayName, href: `/cash-offer/${slug}` },
  ])

  return (
    <div className="bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />

      {/* WebPage Schema — freshness signal (dateModified) for GEO/AI crawlers,
          matching the pattern already used on /market/[suburb] and
          /moving-to-middle-tennessee. Previously missing on this template. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: seo.title,
            url,
            datePublished: '2026-01-15',
            dateModified: city.contentUpdated ?? cashOfferContentLastUpdated,
            inLanguage: 'en-US',
            author: {
              '@type': 'Person',
              name: 'Joshua Fink',
              url: `${SITE}/about`,
              jobTitle: 'Affiliate Broker',
              worksFor: { '@type': 'Organization', name: 'Compass Real Estate' },
            },
            publisher: {
              '@type': 'Organization',
              name: 'Joshua Fink Group',
              url: SITE,
              logo: { '@type': 'ImageObject', url: `${SITE}/compass-logo-black.png` },
            },
          }),
        }}
      />

      {/* FAQ Schema (matches visible content) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: schemaFaqs.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: faqSchemaAnswerText(f) },
            })),
          }),
        }}
      />
      {byTheNumbers ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(byTheNumbersDataset(byTheNumbers)) }}
        />
      ) : null}

      {/* RealEstateAgent Schema — surfaces star-rating rich result */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'RealEstateAgent',
            '@id': 'https://www.joshuafink.com/#agent',
            areaServed: columbiaRows
              ? columbiaRealEstateAgentAreaServed()
              : springHillRows
                ? springHillRealEstateAgentAreaServed()
                : brentwoodRows
                  ? brentwoodRealEstateAgentAreaServed()
                  : rutherfordRows
                    ? rutherfordRealEstateAgentAreaServed()
                    : franklinRows
                      ? franklinRealEstateAgentAreaServed()
                      : davidsonRows
                        ? davidsonRealEstateAgentAreaServed()
                        : smyrnaRows
                          ? smyrnaRealEstateAgentAreaServed()
                          : {
                              '@type': 'City',
                              name: city.schemaCity,
                              addressRegion: 'TN',
                              addressCountry: 'US',
                            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: reviewStats.rating.toFixed(1),
              reviewCount: reviewStats.total,
              bestRating: '5',
              worstRating: '1',
            },
          }),
        }}
      />
      {rutherfordRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(rutherfordSellerListingsItemList(rutherfordRows)),
          }}
        />
      ) : null}
      {franklinRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(franklinSellerListingsItemList(franklinRows)),
          }}
        />
      ) : null}
      {davidsonRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(davidsonSellerListingsItemList(davidsonRows)),
          }}
        />
      ) : null}
      {brentwoodRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(brentwoodSellerListingsItemList(brentwoodRows)),
          }}
        />
      ) : null}
      {columbiaRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(columbiaSellerListingsItemList(columbiaRows)),
          }}
        />
      ) : null}
      {springHillRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(springHillSellerListingsItemList(springHillRows)),
          }}
        />
      ) : null}
      {smyrnaRows ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(smyrnaSellerListingsItemList(smyrnaRows)),
          }}
        />
      ) : null}

      {/* Service Schema — city-specific areaServed */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: `Cash Home Buying — ${city.displayName}`,
            url,
            mainEntityOfPage: url,
            provider: {
              '@type': 'RealEstateAgent',
              name: 'Joshua Fink Group',
              url: 'https://www.joshuafink.com',
              telephone: CASH_OFFER_PHONE.schema,
            },
            description: seo.description,
            areaServed: {
              '@type': 'City',
              name: city.schemaCity,
              containedInPlace: { '@type': 'State', name: 'Tennessee' },
            },
            serviceType: 'Cash Home Buying',
            offers: {
              '@type': 'Offer',
              priceSpecification: {
                '@type': 'PriceSpecification',
                price: '0',
                priceCurrency: 'USD',
                description: 'Zero fees or commissions — closing costs covered',
              },
              availability: 'https://schema.org/InStock',
            },
          }),
        }}
      />

      {/* Hero — compact so the comparison, call, and form are on the first screen. */}
      <div className="bg-black text-white py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
            <div>
              <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
                {seo.eyebrow}
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05] mb-4 font-display">
                {city.headline?.lead ?? 'Sell My House Fast'}{' '}
                <br />
                <span className="italic text-neutral-400">{city.headline?.accent ?? `in ${city.name}.`}</span>
              </h1>
              <p className="text-neutral-300 text-base sm:text-lg leading-relaxed mb-4">
                As-is cash offer in <strong className="text-white">24 hours</strong>. Close in as little as{' '}
                <strong className="text-white">7 days</strong>. No repairs, no commissions, no showings.
              </p>
              {seo.proof ? (
                <p className="text-sm sm:text-base text-white font-semibold leading-relaxed mb-4">{seo.proof}</p>
              ) : null}
              {suburb ? (
                <div className="mb-4">
                  <div className="grid grid-cols-2 gap-2" aria-label={`${city.name} listing versus cash offer`}>
                    <div className="rounded-xl border border-neutral-700 p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-neutral-400">Traditional listing</p>
                      <p className="mt-1 text-2xl font-black">{suburb.avgDaysOnMarket} days</p>
                      <p className="text-xs text-neutral-400 leading-snug">citywide median on market</p>
                    </div>
                    <div className="rounded-xl border border-brand-crimson p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-white">Cash offer</p>
                      <p className="mt-1 text-2xl font-black">24 hrs</p>
                      <p className="text-xs text-neutral-300 leading-snug">to a number · close in 7 days</p>
                    </div>
                  </div>
                  <p className="text-[11px] text-neutral-500 mt-2">{citywideStatsCitation(suburb)}.</p>
                </div>
              ) : null}
              <p className="text-sm text-neutral-300 leading-relaxed mb-4">
                Local Compass broker, licensed since 2008 — not an out-of-state wholesaler. TREC #351484.
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <TrackedTelLink
                  href={CASH_OFFER_PHONE.href}
                  className="inline-flex items-center justify-center gap-2 bg-brand-crimson text-white text-lg sm:text-xl font-black px-6 sm:px-8 py-3.5 sm:py-4 rounded-full tracking-wide transition-all duration-200 hover:bg-brand-crimson-dark hover:shadow-2xl hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-black"
                  aria-label={`Call Joshua at ${CASH_OFFER_PHONE.display}`}
                  data-cta="cash-offer-city-hero-call"
                >
                  <span aria-hidden="true">📞</span> {CASH_OFFER_PHONE.display}
                </TrackedTelLink>
                <a
                  href="#cash-offer-form"
                  className="inline-flex items-center justify-center border border-white text-white text-base font-black px-6 py-3.5 rounded-full hover:bg-white hover:text-black transition-colors"
                >
                  Get my cash offer
                </a>
              </div>
              <p className="text-neutral-400 text-sm mt-3">Call or text anytime — Joshua answers.</p>
            </div>

            <div className="scroll-mt-28">
              <CashOfferForm source={`cash-offer-${slug}`} cityName={city.name} />
            </div>
          </div>
          <div className="mt-8">
            <TrustBadges variant="dark" />
          </div>
        </div>
      </div>

      {slug === 'nashville-tn' ? (
        <section
          aria-labelledby="nashville-closings-proof"
          className="bg-white border-b border-neutral-200"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              Traditional listings · Compass Real Estate
            </p>
            <h2
              id="nashville-closings-proof"
              className="text-2xl sm:text-3xl font-black text-black tracking-tight"
            >
              {davidsonSellerListingsSummary()}
            </h2>
            <p className="text-neutral-700 text-base leading-relaxed mt-4">
              Joshua Fink is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate.
              Licensed since 2008, with {reviewStats.total}+ five-star reviews. Call or text{' '}
              <TrackedTelLink
                href={CASH_OFFER_PHONE.href}
                className="font-semibold text-black underline underline-offset-4"
                aria-label={`Call Joshua at ${CASH_OFFER_PHONE.display}`}
                data-cta="cash-offer-city-closings-call"
              >
                {CASH_OFFER_PHONE.display}
              </TrackedTelLink>
              .
            </p>
          </div>
        </section>
      ) : null}

      {/* Local angle */}
      <div className="bg-neutral-50 py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
            Why Sell for Cash in {city.name}
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight mb-6">
            {city.localHeading ?? (
              <>
                A {city.name} Cash Sale, <span className="font-display italic font-semibold">Priced Locally</span>
              </>
            )}
          </h2>
          <p className="text-neutral-700 text-lg leading-relaxed mb-4">{linkifyNeighborhoods(city.intro, slug)}</p>
          <p className="text-neutral-700 text-lg leading-relaxed mb-4">{linkifyNeighborhoods(city.localAngle, slug)}</p>
          <p className="text-neutral-600 text-base leading-relaxed">
            We buy across {linkifyNeighborhoods(city.areas, slug)} — and everywhere else in {city.displayName}.
          </p>
          {city.asideLink ? (
            <p className="text-neutral-600 text-base leading-relaxed mt-4">
              {city.asideLink.before}
              <Link
                href={city.asideLink.href}
                className="font-semibold text-black underline underline-offset-4"
              >
                {city.asideLink.label}
              </Link>
              {city.asideLink.after}
            </p>
          ) : null}
          {city.differentiator ? (
            <div className="mt-8 border-l-4 border-black bg-white p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
                Licensed broker — not just a cash buyer
              </p>
              <p className="text-neutral-800 text-base leading-relaxed">{city.differentiator}</p>
            </div>
          ) : null}
          {slug !== 'nashville-tn' ? (
            <p className="text-neutral-600 text-base leading-relaxed mt-4">
              If the house is in Davidson County, see{' '}
              <Link
                href="/cash-offer/nashville-tn"
                className="font-semibold text-black underline underline-offset-4"
              >
                we buy houses in Nashville
              </Link>
              .
            </p>
          ) : null}
        </div>
      </div>

      {slug === 'murfreesboro-tn' ? <RutherfordSellerListings /> : null}
      {slug === 'franklin-tn' ? <FranklinSellerListings /> : null}
      {slug === 'nashville-tn' ? <DavidsonSellerListings /> : null}
      {slug === 'brentwood-tn' ? <BrentwoodClosingsProof /> : null}
      {slug === 'brentwood-tn' ? <BrentwoodSellerListings /> : null}
      {slug === 'columbia-tn' ? <ColumbiaSellerListings /> : null}
      {slug === 'spring-hill-tn' ? <SpringHillSellerListings /> : null}
      {slug === 'smyrna-tn' ? <SmyrnaSellerListings /> : null}

      {byTheNumbers ? <ByTheNumbers section={byTheNumbers} /> : null}

      {city.cashBuyersSection ? (
        <section
          id="cash-home-buyers"
          aria-labelledby="cash-home-buyers-heading"
          className="bg-white border-b border-neutral-200 py-16 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-4xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              Cash home buyers
            </p>
            <h2
              id="cash-home-buyers-heading"
              className="text-3xl sm:text-4xl font-black text-black tracking-tight mb-6"
            >
              {city.cashBuyersSection.heading}
            </h2>
            <div className="space-y-4">
              {city.cashBuyersSection.paragraphs.map((paragraph, index) => (
                <p key={index} className="text-neutral-700 text-base leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* Situations */}
      <div className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3 text-center">
            We Buy in Any Situation
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-black text-center tracking-tight mb-10">
            {city.situationsHeading ?? (
              <>
                Whatever You&apos;re Going Through in {city.name} — <span className="font-display italic font-semibold">We Can Help</span>
              </>
            )}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {situations.map((s) => (
              <div key={s.label} className="bg-white border border-neutral-200 rounded-2xl p-6 text-center transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5">
                <span className="text-3xl block mb-3" aria-hidden="true">{s.icon}</span>
                <p className="text-sm font-black text-black">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {city.situationDetails && city.situationDetails.length > 0 ? (
        <div className="bg-neutral-50 py-16 px-4 sm:px-6 lg:px-8 border-t border-neutral-200">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              Common {city.name} Situations
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight mb-10">
              The situations where a {city.name} cash sale actually helps
            </h2>
            <div className="space-y-8">
              {city.situationDetails.map((item) => (
                <article key={item.id} id={item.id}>
                  <h3 className="text-lg font-black text-black mb-2">{item.heading}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{linkifyNeighborhoods(item.body, slug)}</p>
                  {item.href && item.linkLabel ? (
                    <p className="mt-2">
                      <Link href={item.href} className="text-sm font-semibold text-black hover:underline">
                        {item.linkLabel} →
                      </Link>
                    </p>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Social proof */}
      <ReviewStrip variant="light" limit={3} />

      {/* How it works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">Simple Process</p>
        <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-14">
          How It <span className="font-display italic font-semibold">Works</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => (
            <div key={step.num} className="border-t-2 border-black pt-6">
              <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">Step {step.num}</p>
              <h3 className="text-lg font-black text-black mb-3">{step.title}</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Comparison */}
      <div className="bg-black text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3 text-center">The Numbers</p>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-center mb-14">
            Traditional {city.name} Sale vs. <span className="font-display italic font-semibold">Cash Offer</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="border border-neutral-700 rounded-2xl p-8">
              <h3 className="text-lg font-black mb-6 text-neutral-400 uppercase tracking-widest">Traditional Sale</h3>
              <div className="space-y-4">
                {[
                  ['Agent Commission', '5–6%'],
                  ['Closing Costs', '2–3%'],
                  ['Repairs Before Listing', '$5k–$30k+'],
                  ['Time on Market', suburb ? `${suburb.avgDaysOnMarket} days median` : '30–90 days'],
                  ['Showings & Open Houses', 'Yes'],
                  ['Deal Falls Through Risk', 'High'],
                  ['Closing Timeline', '30–60 days after offer'],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between items-center border-b border-neutral-800 pb-3">
                    <span className="text-sm text-neutral-400">{label}</span>
                    <span className="text-sm font-bold text-red-400">{val}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-2 border-brand-crimson rounded-2xl p-8 bg-gradient-to-b from-white/5 to-transparent">
              <h3 className="text-lg font-black mb-6 text-white uppercase tracking-widest">Joshua&apos;s Cash Offer</h3>
              <div className="space-y-4">
                {[
                  ['Agent Commission', '$0'],
                  ['Closing Costs', '$0 — We Cover It'],
                  ['Repairs', '$0 — As-Is'],
                  ['Time to Offer', '24 Hours'],
                  ['Showings', 'None'],
                  ['Deal Falls Through Risk', 'None'],
                  ['Closing Timeline', '7 Days or Your Choice'],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between items-center border-b border-neutral-700 pb-3">
                    <span className="text-sm text-neutral-400">{label}</span>
                    <span className="text-sm font-bold text-white">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {suburb ? (
            <p className="max-w-4xl mx-auto mt-8 text-neutral-400 text-sm leading-relaxed text-center">
              Time on market is the {city.name} citywide median. {citywideStatsCitation(suburb)}.
            </p>
          ) : null}
          {city.compareNote ? (
            <p className="max-w-4xl mx-auto mt-6 text-neutral-300 text-base leading-relaxed text-center">
              {city.compareNote}
            </p>
          ) : null}
        </div>
      </div>

      {/* Neighborhood guide cross-links (if any exist for this city) */}
      {guides.length > 0 && (
        <div className="py-16 px-4 sm:px-6 lg:px-8 border-b border-neutral-200">
          <div className="max-w-7xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              {city.name} Neighborhoods
            </p>
            <h2 className="text-3xl font-black text-black tracking-tight mb-8">
              Selling in a Specific {city.name} Neighborhood?
            </h2>
            {city.marketNote ? (
              <p className="text-neutral-700 text-base leading-relaxed mb-8 max-w-4xl">
                {linkifyNeighborhoods(city.marketNote, slug)}
              </p>
            ) : null}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {guides.slice(0, 6).map((g) => (
                <Link
                  key={g.slug}
                  href={`/neighborhoods/${g.slug}`}
                  className="block border border-neutral-200 rounded-2xl p-5 hover:border-black transition-colors"
                >
                  <h3 className="text-base font-black text-black mb-1">{g.name}</h3>
                  <p className="text-xs text-neutral-500">{g.priceBand} · Read guide →</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {city.countySection ? (
        <section
          id={slug === 'columbia-tn' ? 'maury-county' : `${slug}-county`}
          aria-labelledby={slug === 'columbia-tn' ? 'maury-county-heading' : 'county-detail-heading'}
          className="bg-white border-t border-neutral-200 py-16 px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-4xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              {city.countySection.eyebrow}
            </p>
            <h2
              id={slug === 'columbia-tn' ? 'maury-county-heading' : 'county-detail-heading'}
              className="text-3xl sm:text-4xl font-black text-black tracking-tight mb-8"
            >
              {city.countySection.heading}
            </h2>
            <div className="space-y-6">
              {city.countySection.paragraphs.map((parts, index) => (
                <p key={index} className="text-neutral-700 text-base leading-relaxed">
                  {parts.map((part, partIndex) =>
                    typeof part === 'string' ? (
                      <span key={partIndex}>{part}</span>
                    ) : (
                      <Link
                        key={part.href}
                        href={part.href}
                        className="font-semibold text-black underline underline-offset-4"
                      >
                        {part.label}
                      </Link>
                    ),
                  )}
                </p>
              ))}
            </div>

            {mauryEdgeReviews.length > 0 ? (
              <div className="mt-12">
                <h3 className="text-xl font-black text-black tracking-tight mb-4">
                  Published local reviews
                </h3>
                <div className="space-y-4">
                  {mauryEdgeReviews.map((review) => (
                    <figure key={`${review.transaction}-${review.date}`} className="border border-neutral-200 p-6">
                      <blockquote className="text-neutral-700 text-base leading-relaxed">
                        &ldquo;{review.text}&rdquo;
                      </blockquote>
                      <figcaption className="mt-4 text-sm text-neutral-500">
                        {review.transaction} · {review.date} · {review.rating} out of 5
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            ) : null}

            {mauryEdgeClosings.length > 0 ? (
              <div className="mt-12">
                <h3 className="text-xl font-black text-black tracking-tight mb-2">
                  Closed Tennessee sales
                </h3>
                <p className="text-neutral-600 text-sm leading-relaxed mb-8">
                  Columbia, Spring Hill, and Mount Pleasant rows from the same closing file as the sold page.
                  Each one is a closed Tennessee sale. The public line is the address, the price, and the month.
                </p>
                <div className="space-y-10">
                  {mauryEdgeClosings.map((group) => (
                    <div key={group.anchor}>
                      <h4 className="text-lg font-black text-black">
                        {group.closings.length} in {group.city}
                      </h4>
                      <p className="mt-2 mb-4">
                        <a
                          href={`/sold#${group.anchor}`}
                          className="text-sm font-semibold text-black underline underline-offset-4"
                        >
                          {`See homes Josh has sold in ${group.city} →`}
                        </a>
                      </p>
                      <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
                        {group.closings.map((closing) => (
                          <li
                            key={`${closing.address}-${closing.closeDate}-${closing.side}`}
                            className="py-4"
                          >
                            <p className="text-sm font-black text-black">{closing.address}</p>
                            <p className="text-sm text-neutral-600 mt-1">
                              {closing.city}, {closing.state} {closing.zip} · {formatSoldPrice(closing.soldPrice)} ·{' '}
                              <time dateTime={closing.closeDate.slice(0, 7)}>
                                {formatCloseMonthYear(closing.closeDate)}
                              </time>
                              {' · '}
                              {closing.beds} bed · {formatBaths(closing.baths)} bath · {formatSqft(closing.sqft)} sqft
                              {' · '}
                              {closing.side}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* Seller FAQ — city-specific, folded into the one FAQPage above */}
      {sellerFaqs.length > 0 && (
        <div id="seller-faq" className="bg-white border-t border-neutral-200 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3 text-center">
              Seller Questions
            </p>
            <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-14 text-center">
              {city.sellerFaqHeading ?? `${city.name} seller FAQ`}
            </h2>
            <div className="space-y-8">
              {sellerFaqs.map((faq) => (
                <div key={faq.q} className="border-b border-neutral-200 pb-6">
                  <h3 className="text-lg font-black text-black mb-2">{faq.q}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                  {faq.link && (
                    <Link
                      href={faq.link.href}
                      className="inline-block mt-3 text-sm font-semibold text-black underline underline-offset-4 hover:text-neutral-600"
                    >
                      {faq.link.label} →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Fair cash offer FAQ — city-specific, only when the city defines it */}
      {fairOfferFaqs.length > 0 && (
        <div id="fair-cash-offer" className="bg-neutral-50 border-t border-neutral-200 py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3 text-center">
              Fair Cash Offer
            </p>
            <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-14 text-center">
              What Is a Fair Cash Offer in {city.name}?
            </h2>
            <div className="space-y-8">
              {fairOfferFaqs.map((faq) => (
                <div key={faq.q} className="border-b border-neutral-200 pb-6">
                  <h3 className="text-lg font-black text-black mb-2">{faq.q}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
                  {faq.link && (
                    <Link
                      href={faq.link.href}
                      className="inline-block mt-3 text-sm font-semibold text-black underline underline-offset-4 hover:text-neutral-600"
                    >
                      {faq.link.label} →
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FAQ */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3 text-center">Common Questions</p>
        <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-14 text-center">
          {city.faqHeading ?? (
            <>
              Selling Your {city.name} Home for <span className="font-display italic font-semibold">Cash</span>
            </>
          )}
        </h2>
        <div className="space-y-8">
          {allFaqs.map((faq) => (
            <div key={faq.q} className="border-b border-neutral-200 pb-6">
              <h3 className="text-lg font-black text-black mb-2">{faq.q}</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>

        <p className="text-xs text-neutral-500 mt-10 pt-6 border-t border-neutral-200 leading-relaxed">
          <strong>Disclosure:</strong> Joshua Fink is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass
          Real Estate and may act as a principal (owner) in a cash-offer transaction or partner with a local investor.
          Joshua&apos;s status as a licensed broker is disclosed in writing at offer time in accordance with Tennessee
          Real Estate Commission rules. Cash offers are typically 70–85% of after-repair market value; this tradeoff is
          made explicit so you can choose between speed and retail price.
        </p>
      </div>

      {/* Other paths + nearby cities */}
      <div className="bg-neutral-50 py-16 px-4 sm:px-6 lg:px-8 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase mb-3">Prefer to List?</p>
              <h2 className="text-2xl font-black text-black tracking-tight mb-4">
                Want full market value in {city.name}?
              </h2>
              <p className="text-neutral-600 text-sm leading-relaxed mb-5">
                If your home is in good shape and you can wait 30–90 days, listing traditionally usually nets more.
                Joshua does both — get a free valuation and compare the two paths side by side.
              </p>
              {city.listingSplit ? (
                <p className="text-neutral-600 text-sm leading-relaxed mb-5">
                  {city.listingSplit.note}{' '}
                  <Link href={city.listingSplit.href} className="font-semibold text-black underline underline-offset-4">
                    {city.listingSplit.label}
                  </Link>
                  .
                </p>
              ) : null}
              <div className="flex flex-wrap gap-3">
                <Link href={`/sell/${slug}`} className="inline-flex items-center justify-center bg-black text-white text-sm font-black px-6 py-3 rounded-full hover:bg-neutral-800 transition-colors">
                  Free {city.name} Valuation →
                </Link>
                <Link href={`/buy/${slug}`} className="inline-flex items-center justify-center border border-black text-black text-sm font-black px-6 py-3 rounded-full hover:bg-black hover:text-white transition-colors">
                  Buying in {city.name}?
                </Link>
              </div>
              {city.relatedReading && city.relatedReading.length > 0 ? (
                <div className="mt-8">
                  <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase mb-3">Helpful reading</p>
                  <ul className="space-y-2">
                    {city.relatedReading.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} className="text-sm font-semibold text-black hover:underline">
                          {link.label} →
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
            <div>
              <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase mb-3">Other Middle TN Cities</p>
              <h2 className="text-2xl font-black text-black tracking-tight mb-4">We buy across Middle Tennessee</h2>
              <div className="flex flex-wrap gap-2">
                {otherCities.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/cash-offer/${c.slug}`}
                    className="inline-flex items-center rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-black hover:text-white hover:border-black transition-colors"
                  >
                    {c.slug === 'nashville-tn' ? 'we buy houses in Nashville' : c.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-4">Ready to Get Started?</p>
        <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-4">
          Get Your {city.name} Cash Offer <span className="font-display italic font-semibold">Today</span>
        </h2>
        <p className="text-neutral-600 text-base mb-10 max-w-xl mx-auto">
          No pressure. No obligation. Just a fair offer and a straight answer within 24 hours.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <TrackedTelLink
            href={CASH_OFFER_PHONE.href}
            className="inline-flex items-center justify-center bg-black text-white text-base font-black px-10 py-4 rounded-full tracking-wide transition-all duration-200 hover:bg-neutral-800 hover:shadow-lg active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
            aria-label={`Call Joshua at ${CASH_OFFER_PHONE.display}`}
            data-cta="cash-offer-city-final-call"
          >
            <span aria-hidden="true">📞</span>&nbsp;Call {CASH_OFFER_PHONE.display}
          </TrackedTelLink>
          <a
            href="#cash-offer-form"
            className="inline-flex items-center justify-center border-2 border-black text-black text-base font-black px-10 py-4 rounded-full tracking-wide transition-all duration-200 hover:bg-black hover:text-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2"
          >
            Get My Cash Offer <span aria-hidden="true">→</span>
          </a>
        </div>
        <p className="text-neutral-500 text-sm mt-6">
          Serving {city.displayName} · {linkifyNeighborhoods(city.areas, slug)}
        </p>
      </div>
    </div>
  )
}
