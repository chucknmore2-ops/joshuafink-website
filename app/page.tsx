import type { Metadata } from 'next'
import Link from 'next/link'
import QuietLink from '@/components/QuietLink'
import ListingCard from '@/components/ListingCard'
import CinematicHero from '@/components/CinematicHero'
import SuburbLeadForm from '@/components/SuburbLeadForm'
import TrackedTelLink from '@/components/TrackedTelLink'
import { heroSlides } from '@/lib/hero-slides'
import { listings as featuredListings } from '@/lib/public-listings'
import { buildListingItemList } from '@/lib/listing-schema'
import { isAvailable } from '@/app/listings/page'

export const metadata: Metadata = {
  alternates: { canonical: 'https://www.joshuafink.com' },
  // `absolute` because Next does NOT apply a layout's title.template to the
  // page.tsx of that same segment — so the homepage got no brand appended at
  // all and rendered as a bare "Top Realtor in Middle Tennessee", with neither
  // "Joshua Fink" nor "Compass" on the page that has to win brand searches.
  title: { absolute: 'Joshua Fink | Top Realtor in Middle Tennessee | Compass Real Estate' },
  description:
    'Top-rated Compass agent serving Franklin, Brentwood, Spring Hill, Nashville, and all of Middle Tennessee. Licensed since 2008, 40+ homes a year in Middle Tennessee, 5★ rating from 218+ clients. Free valuation and off-market listing access.',
  openGraph: { url: 'https://www.joshuafink.com' },
}

const stats = [
  { value: '18', label: 'Years Licensed' },
  { value: '40+', label: 'Homes a Year in Middle TN' },
  { value: '★', label: 'Diamond & Titan Award Winner' },
]

// Homepage FAQ — every answer restates copy already published elsewhere on
// this same page (About Teaser, Why Joshua, lead-form microcopy) rather than
// introducing new bio/claim language. This is the one major page template
// on the site without FAQPage schema (suburbs, neighborhoods, cash-offer,
// schools, compare, and the moving guide all have it) — closing that gap
// gives AI answer engines a direct-answer block for brand and service
// queries anchored on the page that matters most for them.
const faqs = [
  {
    q: 'What areas does Joshua Fink serve in Middle Tennessee?',
    a: "Joshua serves the full Middle Tennessee market — Franklin, Brentwood, Spring Hill, Nolensville, Thompson's Station, Nashville, Murfreesboro, Gallatin, Hendersonville, Columbia, Mount Juliet, Lebanon, Smyrna, and La Vergne — with hyperlocal guides for pricing trends, school zones, and commute patterns in each.",
  },
  {
    q: 'How much real estate experience does Joshua Fink have?',
    a: 'Joshua has been licensed since 2008 and sells 40+ homes a year in Middle Tennessee, making him one of the area’s most trusted Affiliate Brokers. Since 2008 he has closed 1,000+ transactions across Davidson, Williamson, Maury, Rutherford, and Sumner counties.',
  },
  {
    q: 'Does Joshua Fink work with both buyers and sellers?',
    a: 'Yes. Joshua represents both buyers and sellers throughout Middle Tennessee — home valuations and listing strategy for sellers, and off-market Compass Coming Soon access plus neighborhood guidance for buyers.',
  },
  {
    q: 'How much does a home valuation from Joshua Fink cost?',
    a: "Nothing. Joshua provides free, same-day home valuations built from actual sold comps — not an algorithm — adjusted for condition, lot size, school zone, upgrades, and recent market shifts, with zero obligation.",
  },
  {
    q: 'How quickly does Joshua Fink respond to inquiries?',
    a: 'Same-day, in most cases. Send a message through the contact form or call/text 615-551-2727 and Joshua personally follows up.',
  },
  {
    q: "What does working with a Compass agent offer that other brokerages don't?",
    a: "Compass is a technology-driven brokerage. Joshua's clients get access to Compass Coming Soon for pre-market listing exposure, Compass Concierge for fronted funds on strategic pre-listing improvements, and AI-powered market analytics — plus visibility to Compass's 30,000+ agent network nationwide.",
  },
]

export default function HomePage() {
  const featuredItemList = buildListingItemList(
    featuredListings,
    'Featured Homes — Joshua Fink, Compass Real Estate'
  )

  // Homepage-level Organization reference (resolves to the full RealEstateAgent
  // definition emitted in app/layout.tsx via shared @id) + BreadcrumbList.
  // Gives brand queries ("Joshua Fink Compass") a homepage-anchored org node
  // and surfaces a breadcrumb trail in SERP snippets.
  const homepageGraph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateAgent',
        '@id': 'https://www.joshuafink.com/#agent',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://www.joshuafink.com/',
          },
        ],
      },
    ],
  }

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homepageGraph) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(featuredItemList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* ── HERO ── cinematic, curated showcase deck (decoupled from active listings) */}
      <CinematicHero slides={heroSlides} />

      {/* ── STATS BAR ── */}
      <section className="bg-neutral-100 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-neutral-200">
            {stats.map((stat) => (
              <div key={stat.label} className="py-8 px-6 text-center">
                <p className="text-4xl font-black text-black mb-1">{stat.value}</p>
                <p className="text-sm text-neutral-500 font-medium tracking-wide">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED LISTINGS ── */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-2">
                Current Listings
              </p>
              <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight">
                Featured <span className="font-display italic font-semibold">Homes</span>
              </h2>
            </div>
            <Link
              href="/listings"
              className="hidden sm:inline-flex text-sm font-semibold text-black underline underline-offset-4 hover:no-underline"
            >
              View All Listings →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredListings.filter((l) => isAvailable(l.status)).slice(0, 6).map((listing) => (
              <ListingCard key={listing.address} listing={listing} featured />
            ))}
          </div>

          <div className="mt-8 sm:hidden text-center">
            <Link
              href="/listings"
              className="inline-flex text-sm font-semibold text-black underline underline-offset-4"
            >
              View All Listings →
            </Link>
          </div>
        </div>
      </section>

      {/* ── SELL CTA ── */}
      <section className="bg-black text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-4">
                Thinking About Selling?
              </p>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tight leading-tight mb-6">
                Find Out What Your<br />
                <span className="font-display italic font-semibold">Home Is Worth.</span>
              </h2>
              <p className="text-neutral-400 text-base leading-relaxed max-w-lg">
                Get a free, no-obligation home valuation from Joshua. Real comps, real numbers —
                not an algorithm. Most sellers are surprised by what their home is worth in
                today&apos;s Middle Tennessee market.
              </p>
              <p className="text-neutral-400 text-base leading-relaxed max-w-lg mt-4">
                Need to sell without listing?{' '}
                <Link href="/cash-offer/nashville-tn" className="font-semibold text-white underline underline-offset-4">
                  We buy houses in Nashville
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 lg:justify-end">
              <Link
                href="/sell"
                className="inline-flex items-center justify-center bg-white text-black text-sm font-bold px-8 py-4 rounded-full tracking-wide transition-all duration-200 hover:bg-neutral-100 hover:shadow-lg active:scale-[0.98]"
              >
                Get My Free Valuation →
              </Link>
              <TrackedTelLink
                href="tel:6155512727"
                className="inline-flex items-center justify-center border border-neutral-600 text-white text-sm font-bold px-8 py-4 rounded-full tracking-wide transition-all duration-200 hover:border-white hover:bg-white/10 active:scale-[0.98]"
                data-cta="home-sell-cta-call"
              >
                Call 615-551-2727
              </TrackedTelLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── INLINE LEAD FORM ── */}
      {/* id + scroll-mt is the target for the hero's first-viewport "Message
          Joshua" CTA, so mobile users get a capture path without hunting. */}
      <section id="contact-form" className="scroll-mt-24 bg-white py-20 border-b border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              Get In Touch
            </p>
            <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-4">
              Talk to <span className="font-display italic font-semibold">Joshua Directly</span>
            </h2>
            <p className="text-neutral-600 leading-relaxed max-w-2xl mx-auto">
              Buying, selling, or just exploring? Send a quick note and Joshua will personally
              reach out same-day with answers, comps, or a tailored Middle Tennessee search.
            </p>
          </div>

          <SuburbLeadForm
            successTitle="Message Sent!"
            successMessage={
              <>
                Joshua will reach out same-day. For anything urgent, call{' '}
                <TrackedTelLink href="tel:6155512727" className="text-black font-semibold underline" data-cta="home-form-success-call">615-551-2727</TrackedTelLink>.
              </>
            }
            resetLabel="Send Another"
          >
            <input type="hidden" name="lead_type" value="general" />
            <input type="hidden" name="source" value="homepage" />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label htmlFor="name" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Full Name *</label>
                <input type="text" id="name" name="name" required placeholder="Jane Smith" autoComplete="name"
                  className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
              </div>
              <div>
                <label htmlFor="phone" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Phone</label>
                <input type="tel" id="phone" name="phone" placeholder="615-555-0000" autoComplete="tel"
                  className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
              </div>
            </div>

            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">Email Address</label>
              <input type="email" id="email" name="email" placeholder="you@example.com" autoComplete="email"
                className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors" />
              <p className="mt-2 text-xs text-[#A0A0A0]">Phone or email — whichever you prefer.</p>
            </div>

            <div>
              <label htmlFor="body" className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">How Can Joshua Help? (optional)</label>
              <textarea id="body" name="body" rows={4}
                placeholder="Buying, selling, neighborhood questions — anything helps Joshua respond with what you need."
                className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#A0A0A0] focus:outline-none focus:border-black transition-colors resize-y" />
            </div>

            <p className="text-xs text-[#A0A0A0]">* Joshua responds same-day. No spam, no pressure.</p>

            <button type="submit"
              className="w-full sm:w-auto text-white text-sm font-bold px-10 py-4 tracking-wide transition-colors"
              style={{ backgroundColor: '#C41E3A' }}>
              Send Message →
            </button>
          </SuburbLeadForm>
        </div>
      </section>

      {/* ── ABOUT TEASER ── */}
      <section className="bg-neutral-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-4">
              About Joshua
            </p>
            <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-6">
              Committed to <span className="font-display italic font-semibold">Closing Deals</span>
            </h2>
            <p className="text-lg text-neutral-600 leading-relaxed mb-8">
              Licensed since 2008, with 40+ homes sold a year in Middle Tennessee, Joshua Fink is one of
              the region&apos;s most trusted Affiliate Brokers. A Diamond &amp; Titan Award winner
              who puts every client&apos;s goals first — and donates a portion of every commission to the
              Children&apos;s Miracle Network.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/about"
                className="inline-flex items-center justify-center bg-black text-white text-sm font-bold px-8 py-3 rounded-full tracking-wide transition-all duration-200 hover:bg-neutral-800 hover:shadow-md active:scale-[0.98]"
              >
                Learn More About Joshua
              </Link>
              <TrackedTelLink
                href="tel:6155512727"
                className="inline-flex items-center justify-center border-2 border-black text-black text-sm font-bold px-8 py-3 rounded-full tracking-wide transition-all duration-200 hover:bg-black hover:text-white active:scale-[0.98]"
                data-cta="home-about-cta-call"
              >
                Call 615-551-2727
              </TrackedTelLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── NEIGHBORHOODS ── */}
      <section className="bg-white py-20 border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
              Your Neighborhood Expert
            </p>
            <h2 className="text-4xl sm:text-5xl font-black text-black tracking-tight mb-4">
              Hyperlocal Insight Across{' '}
              <span className="font-display italic font-semibold">Middle Tennessee</span>
            </h2>
            <p className="text-neutral-600 leading-relaxed">
              Joshua combines on-the-ground neighborhood expertise with Compass market data to help
              buyers and sellers make smarter moves. Explore local guides for pricing trends,
              school zones, commute patterns, and where opportunity is strongest right now.
            </p>
            <p className="text-neutral-600 leading-relaxed mt-4">
              Need to sell without listing?{' '}
              <Link href="/cash-offer/nashville-tn" className="font-semibold text-black underline underline-offset-4">
                We buy houses in Nashville
              </Link>
              , and you can{' '}
              <Link href="/cash-offer/columbia-tn" className="font-semibold text-black underline underline-offset-4">
                sell your house fast in Columbia, TN
              </Link>
              .
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              ['franklin-tn', 'Franklin, TN'],
              ['brentwood-tn', 'Brentwood, TN'],
              ['spring-hill-tn', 'Spring Hill, TN'],
              ['nolensville-tn', 'Nolensville, TN'],
              ['thompsons-station-tn', "Thompson's Station, TN"],
              ['nashville-tn', 'Nashville, TN'],
              ['murfreesboro-tn', 'Murfreesboro, TN'],
              ['gallatin-tn', 'Gallatin, TN'],
              ['hendersonville-tn', 'Hendersonville, TN'],
              ['columbia-tn', 'Columbia, TN'],
              ['mount-juliet-tn', 'Mount Juliet, TN'],
              ['lebanon-tn', 'Lebanon, TN'],
              ['smyrna-tn', 'Smyrna, TN'],
              ['la-vergne-tn', 'La Vergne, TN'],
            ].map(([slug, label]) => (
              <div
                key={slug}
                className="rounded-2xl border border-neutral-200 bg-white px-5 py-4 text-sm"
              >
                <QuietLink
                  href={`/buy/${slug}`}
                  className="block font-semibold text-black hover:underline"
                >
                  {label}
                </QuietLink>
                <QuietLink
                  href={`/sell/${slug}`}
                  className="mt-1 block text-xs text-neutral-500 hover:text-black"
                >
                  Sell your home →
                </QuietLink>
                <QuietLink
                  href={`/cash-offer/${slug}`}
                  className="mt-1 block text-xs text-neutral-500 hover:text-black"
                >
                  {slug === 'nashville-tn'
                    ? 'We buy houses in Nashville →'
                    : slug === 'columbia-tn'
                      ? 'Sell your house fast in Columbia, TN →'
                      : 'Get a cash offer →'}
                </QuietLink>
                <QuietLink
                  href="/neighborhoods"
                  className="mt-1 block text-xs text-neutral-500 hover:text-black"
                >
                  Neighborhood guides →
                </QuietLink>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-neutral-200">
            <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-4">
              Featured Neighborhood Guides
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                ['westhaven-franklin-tn', 'Westhaven (Franklin)'],
                ['mckays-mill-franklin-tn', "McKay's Mill (Franklin)"],
                ['fieldstone-farms-franklin-tn', 'Fieldstone Farms (Franklin)'],
                ['berry-farms-franklin-tn', 'Berry Farms (Franklin)'],
                ['highlands-at-ladd-park-franklin-tn', 'The Highlands at Ladd Park (Franklin)'],
                ['governors-club-brentwood-tn', 'Governors Club (Brentwood)'],
                ['annandale-brentwood-tn', 'Annandale (Brentwood)'],
                ['raintree-forest-brentwood-tn', 'Raintree Forest (Brentwood)'],
                ['burberry-glen-nolensville-tn', 'Burberry Glen (Nolensville)'],
                ['bent-creek-nolensville-tn', 'Bent Creek (Nolensville)'],
                ['tollgate-village-thompsons-station-tn', "Tollgate Village (Thompson's Station)"],
                ['wades-grove-spring-hill-tn', 'Wades Grove (Spring Hill)'],
                ['cherry-grove-spring-hill-tn', 'Cherry Grove (Spring Hill)'],
                ['campbell-station-spring-hill-tn', 'Campbell Station (Spring Hill)'],
                ['autumn-ridge-spring-hill-tn', 'Autumn Ridge (Spring Hill)'],
                ['benevento-spring-hill-tn', 'Benevento (Spring Hill)'],
                ['spring-hill-place-spring-hill-tn', 'Spring Hill Place (Spring Hill)'],
                ['harvest-point-spring-hill-tn', 'Harvest Point (Spring Hill)'],
                ['port-royal-estates-spring-hill-tn', 'Port Royal Estates (Spring Hill)'],
                ['reserve-at-port-royal-spring-hill-tn', 'The Reserve at Port Royal (Spring Hill)'],
                ['hampton-springs-spring-hill-tn', 'Hampton Springs (Spring Hill)'],
                ['dartford-spring-hill-tn', 'Dartford (Spring Hill)'],
                ['east-nashville-tn', 'East Nashville'],
                ['12-south-nashville-tn', '12 South (Nashville)'],
                ['germantown-nashville-tn', 'Germantown (Nashville)'],
                ['sylvan-park-nashville-tn', 'Sylvan Park (Nashville)'],
                ['the-gulch-nashville-tn', 'The Gulch (Nashville)'],
              ].map(([slug, label]) => (
                <QuietLink
                  key={slug}
                  href={`/neighborhoods/${slug}`}
                  className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-black transition-colors hover:bg-black hover:text-white hover:border-black"
                >
                  {label}
                </QuietLink>
              ))}
              <QuietLink
                href="/neighborhoods"
                className="rounded-full border border-black bg-black px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white hover:text-black"
              >
                All neighborhood guides →
              </QuietLink>
            </div>
          </div>
        </div>
      </section>

      {/* ── WHY JOSHUA ── */}
      <section className="bg-black text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-semibold tracking-widest text-neutral-500 uppercase mb-3">
              Why Joshua Fink
            </p>
            <h2 className="text-4xl sm:text-5xl font-black tracking-tight">
              Proven <span className="font-display italic font-semibold">Local Advantage</span>
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Licensed Since 2008',
                body: 'Since 2008, Joshua has navigated every market cycle Middle Tennessee has thrown at buyers and sellers—from the post-recession recovery through the 2021-2022 bidding war frenzy to today\'s normalized market. That experience means he knows when to push, when to wait, and how to structure offers that win without overpaying. Over 1,000+ transactions closed across Davidson, Williamson, Maury, Rutherford, and Sumner counties. Every deal teaches something, and Joshua has been putting those lessons to work since 2008.',
              },
              {
                title: '40+ Homes a Year in Middle Tennessee',
                body: 'Volume matters because it means Joshua is in the market every single day, not occasionally. He sees new inventory before it hits Zillow, knows which neighborhoods are heating up before broad reports confirm it, and has relationships with listing agents across Middle Tennessee that translate into better access and stronger negotiations for his clients. High volume also means a proven operating system: professional photography, strategic pricing, aggressive marketing distribution, disciplined follow-up, and consistent outcomes for both sellers and buyers.',
              },
              {
                title: 'Diamond & Titan Award Winner',
                body: 'These aren\'t participation trophies. The Diamond and Titan Awards recognize top-performing agents in the Compass network based on closed volume and client satisfaction. Fewer than 5% of agents earn these distinctions. For buyers and sellers, working with an award-winning agent means you\'re getting someone whose track record has been independently validated, not self-reported. Results matter when real money is on the line, and Joshua\'s production, consistency, and client outcomes place him among the strongest-performing agents in Tennessee.',
              },
              {
                title: 'Compass Technology Platform',
                body: 'Compass isn\'t just a brokerage, it\'s a technology company. Joshua\'s clients get access to Compass Coming Soon for pre-market listings before MLS exposure, Compass Concierge for fronted funds on strategic home improvements before selling, and AI-powered market analytics that surface pricing opportunities many agents miss. The Compass network spans 30,000+ agents nationwide, giving Joshua\'s listings visibility to qualified buyers relocating from major metros across the country. That blend of platform, reach, and execution creates a measurable edge.',
              },
              {
                title: "Children's Miracle Network Partner",
                body: 'Joshua donates a portion of every commission to the Children\'s Miracle Network, supporting Vanderbilt Children\'s Hospital right here in Nashville. Since partnering with CMN, he\'s helped fund critical pediatric care, medical equipment, and research that supports families throughout Middle Tennessee. This isn\'t a marketing gimmick or one-time campaign; it\'s an ongoing commitment built into how he does business. When you work with Joshua, your transaction does more than close a deal, it contributes directly to children\'s healthcare in your local community.',
              },
              {
                title: 'Free Same-Day Home Valuations',
                body: 'No algorithms. No Zestimate guesswork. Joshua pulls actual sold comps within roughly a half-mile of your address, then adjusts for condition, lot size, school zone, upgrades, and recent market shifts to deliver a defensible number you can make real decisions with—usually within a few hours. Whether you\'re considering selling next week or next year, understanding your home\'s true market value is the foundation for timing, pricing, and planning. It\'s free, same-day in most cases, and comes with zero obligation.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-white/15 bg-white/5 p-6">
                <h3 className="text-lg font-bold mb-3">{item.title}</h3>
                <p className="text-sm text-neutral-300 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="bg-white py-20 border-t border-neutral-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
            Frequently Asked Questions
          </p>
          <h2 className="text-3xl sm:text-4xl font-black text-black tracking-tight mb-10">
            Common <span className="font-display italic font-semibold">Questions</span>
          </h2>
          <div className="space-y-8">
            {faqs.map((faq) => (
              <div key={faq.q} className="border-b border-neutral-200 pb-6">
                <h3 className="text-lg font-black text-black mb-2">{faq.q}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
