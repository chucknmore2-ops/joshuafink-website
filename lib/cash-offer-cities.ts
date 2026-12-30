import {
  formatStatsDate,
  getSuburb,
  marketStatsSource,
  suburbStatsAsOf,
} from './suburbs'
import { latestSnapshot, marketUpdateSlug, monthLabel } from './market-snapshot'
import { rewriteCashOfferProse } from './phone'

/**
 * Per-city cash-offer landing content for /cash-offer/[city].
 *
 * Base facts (name, county, ZIP, median price) are sourced from lib/suburbs.ts so
 * there's a single source of truth — this file only holds the cash-offer-specific
 * prose (local angle + city-flavored FAQs) that makes each page unique for SEO
 * and avoids thin/duplicate content across the 14 markets.
 *
 * Shared sections (situations, how-it-works, comparison table, the licensed-broker
 * disclosure) live in the page template, not here — only what varies by city does.
 */

export type CashOfferSeo = {
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  /** Omit to use the shared sell-fast keyword list in cashOfferSeo. */
  keywords?: string[]
  /**
   * When true, `title` is the full document title and skips the layout
   * template (`| Joshua Fink | Compass Real Estate`), so the query and
   * the click hook stay inside the snippet Google actually shows.
   */
  absoluteTitle?: boolean
  /** Replaces the shared "{county} · Cash Home Buyers" hero eyebrow. */
  eyebrow?: string
  /**
   * Verified local proof for the hero. Same facts as the meta description.
   * Omit when the city has no city-specific closed-sales catalog; the hero
   * then uses the Redfin citywide days-on-market figure only.
   */
  proof?: string
}

/** Document title for a cash-offer city page. Absolute: no layout suffix. */
export function cashOfferDocumentTitle(cityName: string): string {
  return `Sell My House Fast ${cityName} TN | Cash Offer in 24 Hrs | Joshua Fink`
}

export type CashOfferRelatedLink = {
  href: string
  label: string
}

export type CashOfferCityContent = {
  /** Matches the suburb slug so /cash-offer/<slug> mirrors /sell/<slug>. */
  slug: string
  /** Local neighborhoods/landmarks referenced for natural local-keyword coverage. */
  areas: string
  /** 2–3 sentence city-specific cash-offer intro (renders under the hero copy). */
  intro: string
  /** Who sells for cash here + why — distinct local framing. */
  localAngle: string
  /** City-specific cash-offer FAQs (in addition to the shared global FAQ set). */
  faqs: { q: string; a: string }[]
  /** Optional on-page SEO overrides. Omit to use the shared city-template strings. */
  seo?: CashOfferSeo
  /**
   * Optional hero H1. Omit to keep "Sell My House Fast / in {City}."
   * Use when title, meta, and H1 need to share one query (e.g. a cash-offer landing).
   */
  headline?: { lead: string; accent: string }
  /** Replaces "A {city} Cash Sale, Priced Locally". */
  localHeading?: string
  /**
   * Optional comparison of iBuyers, wholesalers, and a licensed local broker.
   * Questions that belong in FAQPage schema also go in `faqs`.
   */
  cashBuyersSection?: { heading: string; paragraphs: string[] }
  /**
   * Clarifies the traditional-listing path versus this cash page.
   * Rendered beside the free-valuation link.
   */
  listingSplit?: { href: string; label: string; note: string }
  /** Replaces "Whatever you're going through in {city} — we can help". */
  situationsHeading?: string
  /** Replaces "Selling your {city} home for cash". */
  faqHeading?: string
  /** Licensed-broker vs cash-buyer-site callout. Set per city when the page needs it. */
  differentiator?: string
  /** Extra compare-table closer. Rendered under the shared traditional-vs-cash grid. */
  compareNote?: string
  /** Expanded situational copy (inherited, foreclosure, etc.). Omit to keep icon cards only. */
  situationDetails?: { id: string; heading: string; body: string; href?: string; linkLabel?: string }[]
  /** Optional related-reading links rendered on this city's cash-offer page only. */
  relatedReading?: CashOfferRelatedLink[]
  /**
   * One sentence under the local-angle copy, with a single internal link.
   * Points a nearby city's cash page at a related market.
   */
  asideLink?: { before: string; href: string; label: string; after: string }
  /**
   * Optional seller FAQ rendered as its own section and folded into the
   * page's single FAQPage JSON-LD. Do not repeat questions already in `faqs`
   * or `fairOfferFaqs`.
   */
  sellerFaqs?: CashOfferFaq[]
  /** Heading for `sellerFaqs`. Defaults to "{city} seller FAQ". */
  sellerFaqHeading?: string
  /**
   * ISO day this city's prose was last edited. Feeds WebPage dateModified and
   * the sitemap lastmod. Omit to use cashOfferContentLastUpdated.
   */
  contentUpdated?: string
  /**
   * Extra city-only market paragraph rendered above the neighborhood guides.
   * Reuse figures already published on the site. Do not add new numbers.
   */
  marketNote?: string
  /**
   * Optional county section. Use published places and figures only.
   * Rendered after the neighborhood guides. Inline links are explicit so a
   * nearby city's guides can be linked without going through city linkify.
   */
  countySection?: CashOfferCountySection
  /**
   * Optional "what is a fair cash offer here?" FAQ block. Rendered as its own
   * section on /cash-offer/[city] and folded into the page's single FAQPage
   * JSON-LD (one FAQPage per page). Reuse figures already published on the
   * site only — the Redfin city median and the 70–85% of after-repair value
   * framing — never new numbers.
   */
  fairOfferFaqs?: CashOfferFaq[]
}

export type CashOfferFaq = {
  q: string
  a: string
  /** Optional supporting link rendered under the visible answer. */
  link?: CashOfferRelatedLink
}

/**
 * FAQ JSON-LD text. When the visible answer has a supporting link, the
 * schema answer includes that URL so the structured data points at the same
 * page the reader sees.
 */
export function faqSchemaAnswerText(faq: {
  a: string
  link?: { href: string; label: string }
}): string {
  if (!faq.link) return faq.a
  const href = faq.link.href.startsWith('http')
    ? faq.link.href
    : `https://www.joshuafink.com${faq.link.href}`
  return `${faq.a} ${faq.link.label}: ${href}`
}

/** Current GNAR market-update link. Rolls when lib/market-snapshot.ts gains a month. */
export function currentMarketUpdatePointer(): { href: string; label: string; clause: string } {
  const snap = latestSnapshot()
  if (!snap) {
    return {
      href: '/market',
      label: 'Middle Tennessee market update',
      clause: 'For the regional trend, see the Middle Tennessee market update.',
    }
  }
  const label = `${monthLabel(snap.month)} Middle Tennessee market update`
  return {
    href: `/blog/${marketUpdateSlug(snap.month)}`,
    label,
    clause: `For the regional trend, see the ${label}, built from ${snap.source} figures.`,
  }
}

function nashvilleMedianLead(): string {
  const suburb = getSuburb('nashville-tn')
  if (!suburb) return "Nashville's citywide median"
  return `Nashville's ${suburb.medianPrice} median (${marketStatsSource}, as of ${formatStatsDate(suburbStatsAsOf(suburb))})`
}

function nashvilleMedianFaq(): CashOfferFaq {
  const update = currentMarketUpdatePointer()
  return {
    q: "Does Nashville's median home price tell me what my cash offer will be?",
    a:
      `No. ${nashvilleMedianLead()} is a citywide midpoint that blends updated East Nashville bungalows with dated homes in Madison, Antioch, and Donelson. ` +
      `A fair offer on your house should be tied to comps near your address and to your home's condition, not to the citywide number. ${update.clause}`,
    link: { href: update.href, label: update.label },
  }
}

export type CashOfferInline = string | CashOfferRelatedLink

export type CashOfferCountySection = {
  eyebrow: string
  heading: string
  paragraphs: CashOfferInline[][]
}

const cityContent: Record<string, CashOfferCityContent> = {
  'franklin-tn': {
    slug: 'franklin-tn',
    areas: 'Cool Springs, Westhaven, Fieldstone Farms, Ladd Park, and historic downtown Franklin',
    intro:
      "Not every Franklin home is ready for a Williamson County showing. If yours needs work, is tied up in an estate, or you simply can't wait out a 21-day listing cycle, a cash sale skips the prep, the repairs, and the showings entirely.",
    localAngle:
      "Franklin's median sits around $849,409 (Redfin, as of November 19, 2026), which means even an as-is or dated home carries real equity — and a fair cash offer lets you capture it without sinking $20K into renovations to compete with the move-in-ready inventory in Cool Springs and Westhaven. Joshua prices off real Williamson County comps, not a national algorithm, so the number reflects what your home actually is.",
    asideLink: {
      before: 'If the house is in Maury County rather than Williamson County, you can ',
      href: '/cash-offer/columbia-tn',
      label: 'sell your house for cash in Columbia, TN',
      after: '.',
    },
    headline: {
      lead: 'Sell My House Fast',
      accent: 'in Franklin, TN.',
    },
    localHeading: 'We Buy Houses in Franklin, TN',
    contentUpdated: '2026-11-19',
    seo: {
      title: cashOfferDocumentTitle('Franklin'),
      description:
        '6 Franklin listings since 2024 (median 15.5 days) vs 61-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Franklin'),
      ogDescription:
        '6 Franklin listings since 2024 (median 15.5 days) vs 61-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727.',
      proof: '6 Franklin listings since 2024, median 15.5 days on market.',
      absoluteTitle: true,
      keywords: [
        'we buy houses Franklin TN',
        'sell my house fast Franklin TN',
        'cash home buyers Franklin TN',
        'sell my house cash Franklin TN',
        'Franklin TN cash offer',
        'Joshua Fink',
      ],
      eyebrow: 'Franklin, TN · Cash Offer',
    },
    countySection: {
      eyebrow: 'Williamson County',
      heading: 'Historic downtown and older Franklin houses',
      paragraphs: [
        [
          'Franklin is in Williamson County. The April 1, 2020 Census counted 83,454 residents. The U.S. Census Bureau estimates 90,226 as of July 1, 2025, which is 8.0% above the April 1, 2020 estimates base (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). The citywide median sale price is $849,409, the median days on market is 61, and the median price per square foot is $331.06, up 5.52% year over year (Redfin, as of November 19, 2026). Those figures are citywide. A cash offer follows the street and the condition.',
        ],
        [
          'Guides on this site cover ',
          { href: '/neighborhoods/westhaven-franklin-tn', label: 'Westhaven' },
          ', ',
          { href: '/neighborhoods/cool-springs-franklin-tn', label: 'Cool Springs' },
          ', ',
          { href: '/neighborhoods/fieldstone-farms-franklin-tn', label: 'Fieldstone Farms' },
          ', ',
          { href: '/neighborhoods/mckays-mill-franklin-tn', label: "McKay's Mill" },
          ', ',
          { href: '/neighborhoods/berry-farms-franklin-tn', label: 'Berry Farms' },
          ', and ',
          { href: '/neighborhoods/highlands-at-ladd-park-franklin-tn', label: 'The Highlands at Ladd Park' },
          '. Historic downtown Franklin and older houses often need systems work a retail buyer will not take on. That is the cash case. A turnkey house in Cool Springs or Westhaven may net more as a traditional listing. Compare Franklin with Brentwood on the ',
          { href: '/compare/franklin-tn-vs-brentwood-tn', label: 'Franklin vs Brentwood' },
          ' page, see the ',
          { href: '/market/franklin-tn', label: 'Franklin market report' },
          ', or start a full-value listing on the ',
          { href: '/sell/franklin-tn', label: 'Franklin sell page' },
          '.',
        ],
        [
          'An inherited Franklin house is a Williamson County question before it is a listing question. Probate is handled at the county level, in the county where the person lived, so a Franklin estate is not a Davidson County filing just because the heirs live in Nashville. Often the authority to sign has to be in place before a sale, even if the estate is not fully closed, and sometimes the court approves the sale itself. Joshua is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008. He is not a probate attorney. The walk-through is ',
          {
            href: '/blog/selling-inherited-house-nashville-tennessee',
            label: 'selling an inherited house in Franklin and Williamson County',
          },
          '.',
        ],
      ],
    },
    faqs: [
      {
        q: 'Can I get a cash offer on a Franklin home that needs major repairs?',
        a: "Yes. Franklin buyers expect pristine, updated homes — so an older or distressed property can be hard to sell traditionally without significant investment. A cash offer is built for exactly that situation: Joshua buys as-is, you skip the renovation spend, and you still capture the equity a $849,409-median market provides (Redfin, as of November 19, 2026).",
      },
      {
        q: 'How fast can I sell my house for cash in Franklin, TN?',
        a: "As fast as 7 days. Because there's no lender, no appraisal contingency, and no inspection-repair negotiation, a Franklin cash closing avoids the three things that stall traditional Williamson County sales. A local title attorney clears title and coordinates closing — typically within the same week once you accept.",
      },
      {
        q: 'Will a cash offer be lower than listing my Franklin home with an agent?',
        a: "Usually, yes — a cash offer typically runs 70–85% of after-repair value. The trade is speed and certainty for top retail dollar. For a turnkey Franklin home with time to wait, listing traditionally nets more, and Joshua will tell you so honestly. For a dated, inherited, or time-sensitive property, the cash route often nets more after you subtract repairs, carrying costs, and months of uncertainty.",
      },
      {
        q: 'Do you buy older homes near historic downtown Franklin that need repairs?',
        a: 'Yes. Historic downtown Franklin and older Williamson County houses often need systems work a retail buyer will not take on. Joshua buys them as-is. A turnkey home in Cool Springs or Westhaven may net more as a traditional listing, and he will say so. Either path is a licensed Compass broker (TREC #351484), licensed since 2008. You get a no-obligation number within 24 hours and can close in as little as 7 days.',
      },
    ],
  },
  'brentwood-tn': {
    slug: 'brentwood-tn',
    areas: 'Governors Club, Annandale, Otter Creek, Brentwood Hills, and the Murray Lane corridor',
    headline: {
      lead: 'Sell My House',
      accent: 'in Brentwood, TN.',
    },
    intro:
      "Need to sell your house in Brentwood? Cash home buyers in Brentwood, TN can take a dated, tenant-occupied, or estate house as-is. Brentwood's luxury buyers expect flawless presentation. If you just need to move without staging a $1,281,609 listing, a cash sale removes the prep, the showings, and the months of carrying costs.",
    localAngle:
      "At a $1,281,609 median (Redfin, as of November 19, 2026), Brentwood homes carry significant equity even in as-is condition — but selling traditionally at this tier means staging, professional photography, and buyers who walk over deferred maintenance. If you want to sell your home in Brentwood, TN, Joshua can buy the house for cash or list it. A cash offer lets you convert that equity now, on your timeline, without spending into a high-expectation market.",
    faqs: [
      {
        q: 'Do you buy higher-value Brentwood homes for cash?',
        a: "Yes. Brentwood's price point ($1,281,609 median, with Governors Club and Murray Lane estates well above) is squarely in range (Redfin, as of November 19, 2026). Whether it's a luxury home that needs updating, an inherited estate, or a property you need to move quickly without a months-long luxury listing campaign, Joshua makes fair, no-obligation cash offers priced off real Brentwood comps.",
      },
      {
        q: 'I inherited a Brentwood home in probate — can I still sell it for cash?',
        a: "Yes. Probate and estate sales are one of the most common cash situations in Brentwood, where long-held family homes often need updating. Joshua and the closing attorney handle the probate coordination, title clearing, and any liens — you don't need to renovate or even clean it out beyond what you want to keep.",
      },
      {
        q: 'How is a cash offer different from an iBuyer in Brentwood?',
        a: "iBuyers like Opendoor often won't touch Brentwood's higher-value or non-cookie-cutter homes, and they charge 5–14% in service fees. Joshua is a local Tennessee broker pricing off actual Brentwood comps — no national algorithm, no service fee, and he'll buy homes with repairs, occupancy, or title issues that iBuyers decline.",
      },
      {
        q: 'Can I get a cash offer on a Brentwood home at any time?',
        a: 'Yes. You can request a no-obligation cash offer any day. Joshua reviews the house and calls within 24 hours. You can close in as little as 7 days, or later if you need time. Brentwood buyers expect flawless presentation, so a dated house or an estate is a common cash sale. A move-in-ready house may net more listed traditionally, and he will show you both numbers. He is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008.',
      },
    ],
    localHeading: 'We Buy Houses in Brentwood, TN',
    faqHeading: 'Sell my house in Brentwood, TN',
    sellerFaqHeading: 'Brentwood seller FAQ',
    contentUpdated: '2026-12-30',
    seo: {
      title: 'Sell My House Brentwood TN | Cash or Listing',
      description:
        'Sell my house in Brentwood with a cash offer or listing. No repairs. Close on your timeline. Compass broker, licensed since 2008.',
      ogTitle: 'Sell My House Brentwood TN | Cash or Listing',
      ogDescription:
        'Sell my house in Brentwood with a cash offer or listing. No repairs. Close on your timeline. Compass broker, licensed since 2008.',
      proof: '10 Brentwood listings since 2022, median 15.5 days on market.',
      absoluteTitle: true,
      keywords: [
        'sell my house brentwood',
        'sell my house fast brentwood tn',
        'we buy houses brentwood tn',
        'cash home buyers brentwood tn',
        'brentwood cash home buyers',
        'sell my house in brentwood',
        'sell my home brentwood tn',
        'Joshua Fink',
      ],
      eyebrow: 'Brentwood, TN · Cash Offer',
    },
    sellerFaqs: [
      {
        q: 'How fast can I sell my house in Brentwood, TN?',
        a: 'You can have a no-obligation cash offer within 24 hours and close in as little as 7 days, or later if you need time. A traditional Brentwood listing is a different clock: the citywide median is 62 days on market (Redfin, as of November 19, 2026). Joshua will show you both paths before you choose.',
      },
      {
        q: 'Do I need repairs to sell my Brentwood house?',
        a: 'Not for a cash sale. Joshua buys Brentwood houses as-is, including dated homes, estate houses, and properties with deferred maintenance. You do not stage, renovate, or host showings. If the house is already move-in ready, a listing may net more, and he will say so.',
      },
      {
        q: 'Should I take a cash offer or list my Brentwood home?',
        a: 'A cash offer is typically 70–85% of after-repair value. You trade some retail price for speed, certainty, and no repairs. If the house is ready for showings and you can wait, listing traditionally usually nets more. Joshua is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008, and he writes both numbers before you choose.',
        link: { href: '/sell/brentwood-tn', label: 'Brentwood sell page' },
      },
      {
        q: 'Are there fees if I sell my Brentwood house for cash?',
        a: 'No. On the cash path there are no agent commissions and no closing costs charged to you. The cash offer you accept is the amount you walk away with. Joshua covers the closing costs. Call or text 615-551-2727.',
      },
      {
        q: 'Which Brentwood areas do you buy houses in?',
        a: 'Joshua buys houses across Brentwood and Williamson County, including Governors Club, Annandale, Otter Creek, Brentwood Hills, Raintree Forest, Witherspoon, The Laurels, and the Murray Lane corridor. Condition does not disqualify a house. The offer is as-is, with a no-obligation number within 24 hours.',
      },
      {
        q: 'Can cash home buyers in Brentwood, TN buy a house that needs work?',
        a: 'Yes. We buy houses in Brentwood, TN that need repairs, including older estates where deferred maintenance stalls a luxury listing. You sell as-is. Joshua Fink is a licensed Compass broker, licensed since 2008. Office: 8119 Isabella Lane Suite 105, Brentwood, TN 37027.',
      },
    ],
    countySection: {
      eyebrow: 'Williamson County',
      heading: 'Older Brentwood estates and a traditional listing',
      paragraphs: [
        [
          'Brentwood is in Williamson County. The citywide median sale price is $1,281,609, the median days on market is 62, and the median price per square foot is $348.57, down 4.09% year over year (Redfin, as of November 19, 2026). Population is essentially flat: the April 1, 2020 Census counted 45,373 residents, and the U.S. Census Bureau estimates 45,313 as of July 1, 2025, a change of -0.1% from the April 1, 2020 estimates base (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025).',
        ],
        [
          'Guides on this site cover ',
          { href: '/neighborhoods/governors-club-brentwood-tn', label: 'Governors Club' },
          ', ',
          { href: '/neighborhoods/annandale-brentwood-tn', label: 'Annandale' },
          ', ',
          { href: '/neighborhoods/raintree-forest-brentwood-tn', label: 'Raintree Forest' },
          ', ',
          { href: '/neighborhoods/witherspoon-brentwood-tn', label: 'Witherspoon' },
          ', and ',
          { href: '/neighborhoods/the-laurels-brentwood-tn', label: 'The Laurels' },
          '. Many of these are older or custom houses where deferred maintenance stalls a luxury listing. Cash buys them as-is. If the house is ready for showings, the full-value path is the ',
          { href: '/sell/brentwood-tn', label: 'Brentwood sell page' },
          '. The side-by-side with Franklin is ',
          { href: '/compare/franklin-tn-vs-brentwood-tn', label: 'Franklin vs Brentwood' },
          ', and the citywide numbers are on the ',
          { href: '/market/brentwood-tn', label: 'Brentwood market report' },
          '.',
        ],
      ],
    },
  },
  'spring-hill-tn': {
    slug: 'spring-hill-tn',
    areas: 'Bridgemore Village, Kedron Village, Autumn Ridge, Tollgate Village, and the Maury County side',
    intro:
      "Spring Hill straddles Williamson and Maury counties and moves fast — but if your home needs work, you're relocating for a GM or plant job, or you're behind on payments, a cash sale lets you skip the repairs and showings and close on your schedule.",
    localAngle:
      "With a $501,321 median (Redfin, as of November 19, 2026), Spring Hill is a value market where many sellers are relocating for work or upsizing quickly. A cash offer is ideal when timing matters more than squeezing the last dollar — Joshua buys as-is across both the Williamson and Maury sides and prices off true local comps.",
    asideLink: {
      before: 'South of the county line, you can ',
      href: '/cash-offer/columbia-tn',
      label: 'sell your house fast in Columbia, TN',
      after: ' — same licensed broker, a call back within 24 hours, and a close in as little as 7 days.',
    },
    headline: {
      lead: 'Sell My House Fast',
      accent: 'in Spring Hill. We Buy Houses.',
    },
    localHeading: 'We Buy Houses in Spring Hill',
    contentUpdated: '2026-11-19',
    seo: {
      title: cashOfferDocumentTitle('Spring Hill'),
      description:
        '4 Spring Hill listings since 2021 (median 9.5 days) vs 67-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727',
      ogTitle: cashOfferDocumentTitle('Spring Hill'),
      ogDescription:
        '4 Spring Hill listings since 2021 (median 9.5 days) vs 67-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727',
      proof: '4 Spring Hill listings since 2021, median 9.5 days on market.',
      absoluteTitle: true,
      eyebrow: 'Spring Hill, TN · Cash Offer',
    },
    listingSplit: {
      href: '/sell/spring-hill-tn',
      label: 'full-value Spring Hill listing',
      note: 'This page is the cash path: as-is, no showings, and a number within 24 hours. Prep, showings, and a traditional close are the',
    },
    countySection: {
      eyebrow: 'Williamson County and Maury County',
      heading: 'Both sides of the Spring Hill line',
      paragraphs: [
        [
          'Spring Hill straddles Williamson County and Maury County. The April 1, 2020 Census counted 50,005 residents. The U.S. Census Bureau estimates 61,336 as of July 1, 2025, which is 21.0% above the April 1, 2020 estimates base (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). The citywide median sale price is $501,321, with 67 days on market and $233.51 per square foot, down 9.67% year over year (Redfin, as of November 19, 2026). Those are citywide figures, not a price for one street. The county line changes the comps and the school zone. Joshua buys on both sides and prices the county the house actually sits in.',
        ],
        [
          'Job relocation, including sellers tied to the GM Spring Hill plant, is a common reason for a cash sale here. GM and Ultium Cells are still growing in Spring Hill, the same employment base named on the Columbia cash page. Neighborhood guides include ',
          { href: '/neighborhoods/autumn-ridge-spring-hill-tn', label: 'Autumn Ridge' },
          ', ',
          { href: '/neighborhoods/wades-grove-spring-hill-tn', label: 'Wades Grove' },
          ', ',
          { href: '/neighborhoods/cherry-grove-spring-hill-tn', label: 'Cherry Grove' },
          ', and the Maury County side: ',
          { href: '/neighborhoods/harvest-point-spring-hill-tn', label: 'Harvest Point' },
          ', ',
          { href: '/neighborhoods/port-royal-estates-spring-hill-tn', label: 'Port Royal Estates' },
          ', ',
          { href: '/neighborhoods/dartford-spring-hill-tn', label: 'Dartford' },
          ', ',
          { href: '/neighborhoods/reserve-at-port-royal-spring-hill-tn', label: 'The Reserve at Port Royal' },
          ', and ',
          { href: '/neighborhoods/hampton-springs-spring-hill-tn', label: 'Hampton Springs' },
          '. The citywide read is the ',
          { href: '/market/spring-hill-tn', label: 'Spring Hill market report' },
          '.',
        ],
      ],
    },
    faqs: [
      {
        q: 'I got relocated for work — can you close fast on my Spring Hill home?',
        a: "Yes. Job relocation is one of the most common cash-sale reasons in Spring Hill given the GM Spring Hill plant and broader Middle TN employment base. Joshua can close in as little as 7 days so you're not carrying two mortgages or rushing a traditional listing from out of state.",
      },
      {
        q: 'Does it matter whether my Spring Hill home is in Williamson or Maury County?',
        a: "No — Joshua buys on both sides of the county line. The line affects taxes and school zoning, and he'll factor the correct county comps into your offer, but it doesn't change your ability to get a fast, as-is cash offer.",
      },
      {
        q: 'Can I sell my Spring Hill house as-is without making repairs?',
        a: "Yes. You make zero repairs, do zero cleaning, and host zero showings. Spring Hill's newer-construction inventory sets a high bar for traditional buyers, so an older or worn home often sells far more easily — and nets comparably after repair costs — through a cash offer.",
      },
      {
        q: 'What is the difference between a Spring Hill listing and a cash offer?',
        a: 'A full-value listing is the traditional path: prep, showings, and a close that usually takes longer. It lives on the Spring Hill sell page. A cash offer on this page is as-is, with no showings, a no-obligation number within 24 hours, and a close in as little as 7 days. Cash offers are typically 70–85% of after-repair value. Joshua is the same licensed Compass broker (TREC #351484), licensed since 2008, either way, and he will show you both numbers before you choose.',
      },
    ],
  },
  'nolensville-tn': {
    slug: 'nolensville-tn',
    areas: 'Bent Creek, Scales Farmstead, Benington, Winterset Woods, and historic downtown Nolensville',
    intro:
      "Nolensville's newer subdivisions set a high bar for condition. If your home is older, on acreage that needs clearing, or tied to an estate or divorce, a cash offer lets you sell as-is without competing against the move-in-ready inventory in Bent Creek and Scales Farmstead.",
    localAngle:
      "At a $969,326 median (Redfin, as of November 19, 2026) in fast-growing Williamson County, Nolensville homes hold strong equity — but much of the market is new construction, so an older or distressed property can struggle traditionally. A cash sale converts your equity now, with no prep and no showings.",
    localHeading: 'Sell My House Fast in Nolensville',
    contentUpdated: '2026-11-19',
    seo: {
      title: cashOfferDocumentTitle('Nolensville'),
      description:
        'Nolensville homes average 64 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Nolensville'),
      ogDescription:
        'Nolensville homes average 64 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Call 615-551-2727.',
      absoluteTitle: true,
      eyebrow: 'Nolensville, TN · Cash Offer',
    },
    countySection: {
      eyebrow: 'Williamson County',
      heading: 'Historic downtown Nolensville and the new subdivisions',
      paragraphs: [
        [
          'Nolensville is in Williamson County. Founded in 1797, it is still anchored by a historic downtown of 1800s buildings. The population climbed from 13,829 at the 2020 Census to an estimated 16,200+ in 2026 — roughly 17% growth in five years (U.S. Census Bureau). The citywide median sale price is $969,326, with 64 days on market and $296.7 per square foot, down 8.55% year over year (Redfin, as of November 19, 2026). Those are citywide figures.',
        ],
        [
          'Guides on this site cover ',
          { href: '/neighborhoods/bent-creek-nolensville-tn', label: 'Bent Creek' },
          ', ',
          { href: '/neighborhoods/scales-farmstead-nolensville-tn', label: 'Scales Farmstead' },
          ', ',
          { href: '/neighborhoods/benington-nolensville-tn', label: 'Benington' },
          ', and ',
          { href: '/neighborhoods/burberry-glen-nolensville-tn', label: 'Burberry Glen' },
          '. Newer subdivisions set a high bar for condition. An older house, or one on acreage, can sell as-is for cash without a renovation. The citywide numbers are on the ',
          { href: '/market/nolensville-tn', label: 'Nolensville market report' },
          ', and a traditional listing starts on the ',
          { href: '/sell/nolensville-tn', label: 'Nolensville sell page' },
          '.',
        ],
      ],
    },
    faqs: [
      {
        q: 'Can I sell an older Nolensville home for cash against all the new construction?',
        a: "Yes — that's exactly when cash makes sense. Nolensville buyers gravitate to new builds in Bent Creek and Benington, which can leave an older home sitting if listed as-is. Joshua makes a fair cash offer on the home as it stands, so you don't have to renovate to compete.",
      },
      {
        q: 'I have acreage in Nolensville — do you buy land and homes that need clearing?',
        a: "Yes. Nolensville still has rural and acreage tracts, and Joshua buys homes on land, including properties with outbuildings, deferred maintenance, or overgrowth. You leave what you don't want — the cleanup is handled after closing.",
      },
      {
        q: 'How fast can a Nolensville cash sale close?',
        a: "As little as 7 days, or on your timeline. With no lender, appraisal, or inspection-repair back-and-forth, the only real step is the title attorney clearing title and scheduling closing — usually within the same week you accept.",
      },
      {
        q: 'Do you buy houses in historic downtown Nolensville and in the Williamson County subdivisions?',
        a: 'Yes. That includes historic downtown Nolensville, Bent Creek, Scales Farmstead, Benington, and Burberry Glen. Newer subdivisions set a high bar for condition. An older house can sell as-is for cash without a renovation. You get a no-obligation offer within 24 hours and can close in as little as 7 days.',
      },
    ],
  },
  'thompsons-station-tn': {
    slug: 'thompsons-station-tn',
    areas: 'Bridgewater, Tollgate, Laurelbrook, Southbrooke, and the rural acreage tracts',
    seo: {
      title: cashOfferDocumentTitle("Thompson's Station"),
      description:
        "Thompson's Station homes average 83 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Call 615-551-2727.",
      ogTitle: cashOfferDocumentTitle("Thompson's Station"),
      ogDescription:
        "Thompson's Station homes average 83 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Call 615-551-2727.",
      absoluteTitle: true,
      eyebrow: "Thompson's Station, TN · Cash Offer",
    },
    intro:
      "Thompson's Station mixes new subdivisions with rural acreage. Whether your home needs work, sits on land that's become hard to maintain, or you're settling an estate, a cash offer lets you sell as-is and close on your schedule.",
    localAngle:
      "With a $852,937 median (Redfin, as of November 19, 2026) and a lot of land in the mix, Thompson's Station sellers often value speed and simplicity — especially on acreage or older homes that don't fit the new-build demand. Joshua buys as-is and prices off real Williamson County comps.",
    asideLink: {
      before: 'Farther south in Maury County, start with a ',
      href: '/cash-offer/columbia-tn',
      label: 'cash offer in Columbia',
      after: ' if the house is in Columbia rather than Thompson’s Station.',
    },
    faqs: [
      {
        q: 'Do you buy homes on acreage in Thompson’s Station?',
        a: "Yes. Thompson's Station has significant rural and large-lot inventory, and Joshua regularly buys homes on acreage — including properties with barns, outbuildings, or land that's gotten hard to maintain. The offer reflects the land and the home together.",
      },
      {
        q: 'My Thompson’s Station home needs a new roof and HVAC — can I still sell for cash?',
        a: "Yes. Major-system repairs are exactly what as-is cash offers are for. You don't replace the roof or HVAC; Joshua factors current condition into the offer, and you avoid spending tens of thousands to make the home listing-ready.",
      },
      {
        q: 'Is a cash offer worth it in a growing market like Thompson’s Station?',
        a: "It depends on your situation. If the home is turnkey and you can wait, listing traditionally in a $852,937 median market may net more (Redfin, as of November 19, 2026). If it's dated, inherited, or you need to move now, the cash route often nets more after repairs, carrying costs, and time — and Joshua will walk you through both honestly.",
      },
    ],
  },
  'nashville-tn': {
    slug: 'nashville-tn',
    areas: 'East Nashville, Wedgewood-Houston, Madison, Antioch, Donelson, and the urban core',
    intro:
      'Need to sell your home fast in Nashville? We buy houses in Nashville in any condition — inherited homes, tired rentals, pre-foreclosure, vacant houses, and properties that need more work than a retail buyer will take on. A cash offer lets you sell any of them as-is, without waiting on a traditional listing.',
    localAngle:
      "Across Davidson County, Nashville's $457,132 median (Redfin, as of November 19, 2026) spans everything from updated East Nashville bungalows to dated homes in Madison, Antioch, and Donelson that are hard to sell traditionally. Cash is the cleanest exit for landlords done with tenants, heirs settling an estate, or owners facing foreclosure — Joshua buys in any condition, anywhere in the metro.",
    headline: {
      lead: 'We Buy Houses',
      accent: 'in Nashville.',
    },
    situationsHeading: 'We buy houses in Nashville — any situation',
    contentUpdated: '2026-11-19',
    marketNote:
      "Davidson County is not one housing market. The citywide median sale price is $457,132, with 66 days on market and $262.21 per square foot, down 3.76% year over year (Redfin, as of November 19, 2026). Davidson County's April 1, 2020 Census count was 715,884. The U.S. Census Bureau estimates 745,904 residents as of July 1, 2025, a 4.2% increase from the April 1, 2020 estimates base (U.S. Census Bureau QuickFacts; Population Estimates, Vintage 2025). The neighborhood guides on this site publish these price bands: East Nashville $450K – $1.2M+, 12 South $700K – $1.8M+, Germantown $500K – $1.5M+, Sylvan Park $550K – $1.3M+, The Gulch $400K – $1.5M+ (condos), and Green Hills: No published median. A cash offer follows the block and the condition, not the citywide midpoint. Joshua also buys in Madison, Antioch, Donelson, Bordeaux, and Hermitage.",
    seo: {
      title: cashOfferDocumentTitle('Nashville'),
      description:
        '67 Nashville listings since 2021 (median 10 days) vs 66-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Nashville'),
      ogDescription:
        '67 Nashville listings since 2021 (median 10 days) vs 66-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727.',
      proof: '67 Nashville listings since 2021, median 10 days on market.',
      absoluteTitle: true,
      keywords: [
        'we buy houses Nashville',
        'we buy houses Nashville TN',
        'cash offer Nashville TN',
        'Nashville TN cash offer',
        'sell my house fast Nashville',
        'sell my house fast Nashville TN',
        'sell my home fast Nashville',
        'sell my home fast Nashville TN',
        'cash home buyer Nashville',
        'cash home buyers in Nashville',
        'sell house as-is Nashville',
        'Joshua Fink',
      ],
      eyebrow: 'Nashville, TN · Cash Offer',
    },
    cashBuyersSection: {
      heading: 'Cash home buyers in Nashville',
      paragraphs: [
        'Cash home buyers in Nashville fall into three groups. National iBuyers price with an algorithm and often charge a service fee of 5–14%. Wholesalers put a house under contract and then assign that contract to someone else, so the person who closes is not the person who made the offer. A licensed local broker prices off Davidson County comps and can also list the house if a traditional sale would net more.',
        'Joshua Fink is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008. A cash offer is typically 70–85% of after-repair value. You get a no-obligation number within 24 hours and can close in as little as 7 days, as-is, with no commissions. He also writes a traditional-listing estimate so you can compare the two paths before you choose. Call or text 615-551-2727.',
      ],
    },
    differentiator:
      "Most “sell my house fast Nashville” results are cash-buyer websites. Joshua is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate — 218+ five-star reviews, and he has been licensed since 2008 in Middle Tennessee. He can buy your Nashville home for cash or list it for full market value, and he shows you both numbers in writing before you choose.",
    compareNote:
      "The table is the tradeoff in plain numbers. What it doesn’t show: Joshua runs both paths. If your Nashville home is in good shape and you can wait 30–90 days, listing usually nets more — and he’ll say so. If you need to sell your house fast in Nashville, cash is the certain close. Either way you deal with the same licensed broker, not a call center.",
    situationDetails: [
      {
        id: 'inherited',
        heading: 'Selling an inherited house in Nashville',
        body: 'Probate, siblings who don’t agree, and a house that hasn’t been updated in years are the usual mix. Joshua buys inherited Nashville homes as-is — cleanout, repairs, and leftover belongings included — and the closing attorney coordinates title around the probate timeline. Out-of-state heirs can sign remotely.',
        href: '/blog/selling-inherited-house-nashville-tennessee',
        linkLabel: 'Selling an inherited house in Nashville',
      },
      {
        id: 'divorce',
        heading: 'Selling a house during a Nashville divorce',
        body: 'When the house is the last asset tying two people together, a cash close is often cleaner than months of showings. Joshua gives one written offer, coordinates with both parties and the closing attorney, and splits proceeds per your agreement — often within a couple of weeks.',
      },
      {
        id: 'foreclosure',
        heading: 'Behind on payments or facing foreclosure',
        body: 'A notice of default or a sale date on the calendar shrinks your options every week. A fast cash close can pay off the lender before the auction and protect remaining equity and credit. Call as early as you can; if you’re upside-down, Joshua can still walk a short sale with most major Tennessee lenders.',
        href: '/blog/facing-foreclosure-nashville-tn',
        linkLabel: 'Foreclosure guide',
      },
      {
        id: 'vacant',
        heading: 'Selling a vacant Nashville house',
        body: 'Empty houses get expensive fast — insurance, vandalism, frozen pipes, code violations. There are no tenants to coordinate and no need to keep the place show-ready. Send the address; Joshua prices it as-is and can often close inside two weeks.',
      },
      {
        id: 'liens',
        heading: 'Selling a Nashville house with liens',
        body: 'Tax liens, contractor liens, HOA liens, and judgments attach to the property — they don’t have to kill the deal. The closing attorney pays lienholders from the proceeds before you get your check. If the liens exceed value, Joshua will talk through whether a short sale or negotiated payoff still works.',
      },
      {
        id: 'as-is',
        heading: 'As-is, fire-damaged, or major repairs',
        body: 'Fire, water, mold, foundation, hoarder conditions — Joshua buys Nashville homes completely as-is. You’re not warranting condition or negotiating after an inspector finds something. Damage is priced into the offer up front, and that’s the number that funds.',
      },
      {
        id: 'tenants',
        heading: 'Tired of tenants — or can’t get them out',
        body: 'You don’t have to evict, turn the unit, or wait for a lease to end. Joshua buys tenant-occupied Nashville rentals as-is and handles occupancy after closing, so you exit the property and the landlord headaches in one step.',
      },
    ],
    relatedReading: [
      { href: '/blog/cash-offer-vs-ibuyer-vs-listing-middle-tennessee', label: 'Cash offer vs. iBuyer vs. listing' },
      { href: '/blog/traditional-sale-vs-cash-offer-nashville', label: 'Traditional sale vs. cash offer in Nashville' },
      { href: '/blog/sell-inherited-house-nashville-tn', label: 'Selling an inherited Nashville house' },
      {
        href: '/blog/selling-inherited-house-nashville-tennessee',
        label: 'Selling an inherited house in Nashville and Williamson County',
      },
      { href: '/blog/facing-foreclosure-nashville-tn', label: 'Facing foreclosure in Nashville' },
      { href: '/sell/nashville-tn', label: 'List your Nashville home instead' },
      { href: '/cash-offer/columbia-tn', label: 'sell house fast Columbia TN' },
    ],
    fairOfferFaqs: [
      {
        q: 'What is a fair cash offer for a house in Nashville?',
        a: "A fair cash offer starts from your home's after-repair value — what it would sell for fixed up, based on recent Davidson County comps — and accounts for the repairs it actually needs. Investor cash offers typically land at 70–85% of after-repair value; where yours falls inside that range depends on condition, not on a formula. The less work the house needs, the closer the offer should sit to the top of the range.",
      },
      nashvilleMedianFaq(),
      {
        q: 'How can I tell if a Nashville cash offer is fair?',
        a: "Ask for the math. A fair offer shows the after-repair value, the comps behind it, and the repair estimate, so you can check each piece yourself. Joshua puts that in writing next to a traditional-listing estimate, because he also lists homes with Compass. If an offer comes with no comps and no repair breakdown, compare it against a second opinion before you sign — you're never obligated to accept.",
      },
    ],
    faqs: [
      {
        q: 'Who are the best cash home buyers in Nashville?',
        a: 'There is no published ranking of cash home buyers in Nashville. Compare who is actually buying, whether the offer is in writing, and whether you can see the comps. iBuyers such as Opendoor often charge 5–14% in service fees and decline homes that need repairs, are occupied, or have liens. Wholesalers assign the contract instead of closing themselves. Joshua Fink is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008. He buys Nashville houses for cash in any condition, shows the after-repair math next to a traditional-listing estimate, and does not charge a commission on the cash path. Call or text 615-551-2727. Office: 8119 Isabella Lane Suite 105, Brentwood, TN 37027.',
      },
      {
        q: 'I keep seeing “we buy houses Nashville.” Who actually buys?',
        a: 'Joshua Fink does. He is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass, licensed since 2008 — not an out-of-town sign company. He buys Nashville houses for cash in any condition, with a no-obligation offer within 24 hours and a close in as little as 7 days. No repairs and no commissions. He also shows you a traditional listing number if that would net more. Call or text 615-551-2727. Office: 8119 Isabella Lane Suite 105, Brentwood, TN 37027.',
      },
      {
        q: 'How fast can I sell my home in Nashville?',
        a: "You'll have a no-obligation cash offer within 24 hours, and you can close in as little as 7 days. There's no lender, appraisal, or inspection-repair loop — a Tennessee title attorney clears title and schedules closing, usually within the same week you accept. If you need to sell your home fast in Nashville, this is the path built for a firm timeline rather than a 30–90 day listing. Need longer? Joshua closes on your schedule.",
      },
      {
        q: 'Can I sell my house fast in Nashville without listing it?',
        a: "Yes. A cash sale skips MLS, showings, staging, and buyer financing. Joshua buys as-is across Davidson County — East Nashville, Madison, Antioch, Donelson, and the urban core included — so you can sell your house fast in Nashville without listing it. If you'd rather chase full retail, he can also list it traditionally and walk you through both numbers.",
      },
      {
        q: 'How do cash home buyers work in Nashville?',
        a: "A cash buyer looks at your Nashville home, estimates after-repair value, subtracts repairs and holding costs, and offers a number they can close without a bank. Joshua's offers typically land at 70–85% of after-repair value. There is no appraisal contingency and no inspection re-trade — the offer you accept is the number that funds at a Tennessee closing attorney. If listing would net more, he'll show you that math too, because he also sells homes the traditional way with Compass.",
      },
      {
        q: 'I’m a landlord ready to sell my Nashville rental — can you buy it with tenants in place?',
        a: "Yes. Tenant-occupied Nashville rentals are one of the most common cash purchases — you don't have to evict, turn the unit, or wait for a lease to end. Joshua buys with tenants in place and handles the occupancy, so you exit the property and the landlord headaches at once.",
      },
      {
        q: 'Can you stop a foreclosure on my Nashville home?',
        a: "Often, yes — but timing is critical. If you're behind on payments or have a sale date approaching, a fast cash close can pay off the lender before foreclosure completes and protect your remaining equity and credit. Call Joshua as early as possible; the more time before the sale date, the more options exist, including a short sale if you're upside-down.",
      },
      {
        q: 'Do you buy homes in every part of Nashville?',
        a: "Yes — East Nashville, Madison, Antioch, Donelson, Bordeaux, Hermitage, and the urban core. Condition and neighborhood don't disqualify a home; Joshua makes as-is cash offers across all of Davidson County and the surrounding metro.",
      },
      {
        q: 'I inherited a Nashville home and I live out of state — can I still sell?',
        a: "Yes. Out-of-state heirs sell Nashville homes this way all the time. Joshua and the closing attorney coordinate probate and title; you sign remotely. You don't have to fly in, clean out the house, or make repairs. If the estate is still in probate, the contract can wait on the court — no penalty for a longer timeline.",
      },
      {
        q: 'What if my Nashville house is already listed with an agent?',
        a: "If you're under a listing agreement, you may still owe your agent a commission on a private sale — check the contract first. Joshua is a licensed broker, so he can talk with your listing agent directly or wait until the listing expires. He won't ask you to break an agreement.",
      },
      {
        q: 'Do you buy vacant or fire-damaged Nashville homes as-is?',
        a: 'Yes. Vacant houses, fire or water damage, code violations, hoarder conditions — Joshua buys Nashville homes completely as-is. You make zero repairs. Condition is priced into the offer up front, and that’s the number that funds.',
      },
      {
        q: 'Can I sell my Nashville house during a divorce?',
        a: 'Yes. A cash close avoids months of showings while a marriage is ending. Joshua coordinates with both parties and the closing attorney so proceeds split per your agreement, often within a couple of weeks.',
      },
    ],
  },
  'murfreesboro-tn': {
    slug: 'murfreesboro-tn',
    contentUpdated: '2026-11-19',
    seo: {
      title: cashOfferDocumentTitle('Murfreesboro'),
      description:
        '3 Murfreesboro listings since 2022 (median 5 days) vs 64-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Murfreesboro'),
      ogDescription:
        '3 Murfreesboro listings since 2022 (median 5 days) vs 64-day citywide median (Redfin). Compass broker, licensed since 2008, not a wholesaler. Call 615-551-2727.',
      proof: '3 Murfreesboro listings since 2022, median 5 days on market.',
      absoluteTitle: true,
      eyebrow: 'Murfreesboro, TN · Cash Offer',
    },
    areas: 'Oaklands, Blackman, Northfield, Ellendale, and downtown Murfreesboro',
    intro:
      "Murfreesboro is one of the fastest-growing cities in the state, but plenty of homes here need work, are caught in an estate, or belong to owners who need to move before MTSU's rental rush. A cash offer lets you sell as-is and close fast.",
    localAngle:
      "With a $426,703 median (Redfin, as of November 19, 2026) in Rutherford County, Murfreesboro is an affordability-driven market where speed often beats squeezing the last dollar. Joshua buys as-is — including tired student rentals near MTSU, inherited homes, and properties needing major repairs — and prices off real local comps.",
    faqs: [
      {
        q: 'Can you buy my MTSU-area rental property for cash?',
        a: "Yes. Worn student rentals near MTSU are a frequent cash purchase in Murfreesboro. Joshua buys with tenants in place and as-is, so you skip the turn, the repairs, and the leasing cycle, and exit the property cleanly between school years or any time.",
      },
      {
        q: 'How fast can I sell a Murfreesboro house for cash?',
        a: "As little as 7 days. Murfreesboro's growth means traditional listings still move, but a cash sale removes lender, appraisal, and inspection delays entirely — useful when you're relocating, settling an estate, or need certainty on a closing date.",
      },
      {
        q: 'Do you buy Murfreesboro homes that need major repairs?',
        a: "Yes — foundation issues, roof, HVAC, water or fire damage, code violations. Joshua buys completely as-is across Rutherford County, factors condition into the offer, and handles cleanup after closing. You spend nothing on repairs.",
      },
    ],
  },
  'gallatin-tn': {
    slug: 'gallatin-tn',
    areas: 'Station Camp, Lakeside, Sanders Ferry, Wynbrooke, and downtown Gallatin',
    intro:
      "Gallatin blends lakeside living with affordable Sumner County inventory. If your home needs work, is part of an estate, or you need to relocate quickly, a cash offer lets you sell as-is without the wait of a traditional listing.",
    localAngle:
      "At a $423,216 median (Redfin, as of November 19, 2026), Gallatin is one of the more affordable Sumner County markets — which means even a dated or distressed home holds usable equity. A cash sale is the simplest path for heirs, downsizers, and owners who'd rather not invest in repairs before selling.",
    localHeading: 'Cash Home Buyers in Gallatin',
    contentUpdated: '2026-11-19',
    seo: {
      title: cashOfferDocumentTitle('Gallatin'),
      description:
        'Gallatin homes average 67 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Cash offer in 24 hrs. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Gallatin'),
      ogDescription:
        'Gallatin homes average 67 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Cash offer in 24 hrs. Call 615-551-2727.',
      absoluteTitle: true,
      keywords: [
        'sell my house fast Gallatin TN',
        'cash house buyers Gallatin TN',
        'cash home buyers Gallatin',
        'we buy houses Gallatin TN',
        'Gallatin TN cash offer',
        'Joshua Fink',
      ],
      eyebrow: 'Gallatin, TN · Cash Home Buyers',
    },
    countySection: {
      eyebrow: 'Sumner County',
      heading: 'Station Camp, Fairvue, and the Old Hickory Lake side',
      paragraphs: [
        [
          'Gallatin is in Sumner County, on Old Hickory Lake. The citywide median sale price is $423,216, with 67 days on market and $220.22 per square foot, up 4.44% year over year (Redfin, as of November 19, 2026). Population grew from about 44,400 at the 2020 Census to an estimated 53,000+ in 2026 — roughly 19% in five years (U.S. Census Bureau). Volunteer State Community College’s main campus is in Gallatin. The city completed a $31 million connector road from SR-109 to Dobbins Pike in 2022.',
        ],
        [
          'Neighborhood guides on this site cover ',
          { href: '/neighborhoods/fairvue-plantation-gallatin-tn', label: 'Fairvue Plantation' },
          ' and ',
          { href: '/neighborhoods/foxland-harbor-gallatin-tn', label: 'Foxland Harbor' },
          ', both on the lake, along with Station Camp, Sanders Ferry, Lakeside, Wynbrooke, and downtown Gallatin. Hendersonville is the next city west, also in Sumner County, with its own ',
          { href: '/cash-offer/hendersonville-tn', label: 'Hendersonville cash offer' },
          '. Citywide numbers are on the ',
          { href: '/market/gallatin-tn', label: 'Gallatin market report' },
          '. A traditional listing starts on the ',
          { href: '/sell/gallatin-tn', label: 'Gallatin sell page' },
          '.',
        ],
      ],
    },
    faqs: [
      {
        q: 'Can I sell an inherited Gallatin home for cash?',
        a: "Yes. Inherited and estate homes are among the most common cash sales in Gallatin, where long-held family properties often need updating. Joshua and the closing attorney handle probate coordination and title — you don't renovate, and you can leave behind whatever you don't want.",
      },
      {
        q: 'Do you buy lakefront or near-lake homes in Gallatin?',
        a: "Yes. Gallatin's Old Hickory Lake proximity (Sanders Ferry, Lakeside) is a plus, and Joshua buys near-lake and waterfront homes as-is. Condition doesn't disqualify the property — the offer reflects both location and current state.",
      },
      {
        q: 'Is a cash offer competitive in an affordable market like Gallatin?',
        a: "It can be very competitive for the right situation. In a $423,216 market (Redfin, as of November 19, 2026), the repair-and-carry costs of getting a dated home listing-ready often eat much of the retail premium. For as-is, inherited, or time-sensitive sales, the cash net is frequently close to — or better than — a traditional sale, and Joshua will show you both.",
      },
      {
        q: 'How do I sell my house fast in Gallatin, TN?',
        a: 'Request a cash offer on this page. You will have a no-obligation number within 24 hours and can close in as little as 7 days, as-is, with no showings and no commissions. Gallatin homes are averaging 67 days on market at a $423,216 median (Redfin, as of November 19, 2026). If the house is move-in-ready and you can wait, listing traditionally may net more, and Joshua will show you both numbers. He is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008.',
      },
      {
        q: 'Do cash house buyers in Gallatin buy lake homes and Station Camp houses?',
        a: 'Yes. Joshua buys across Sumner County, including Station Camp, Sanders Ferry, Lakeside, downtown Gallatin, Fairvue Plantation, and Foxland Harbor, plus near-lake and waterfront homes on Old Hickory Lake. Condition does not disqualify a house. The offer is as-is. Hendersonville has its own cash-offer page because those comps are different.',
      },
    ],
  },
  'hendersonville-tn': {
    slug: 'hendersonville-tn',
    areas: 'Indian Lake, Sanders Ferry, Drakes Creek, Durham Farms, and Walton Ferry',
    intro:
      "Hendersonville's Old Hickory Lake setting draws steady demand, but lakeside and older homes often need work that retail buyers won't take on. A cash offer lets you sell as-is — no repairs, no showings, no waiting.",
    localAngle:
      "With a $513,143 median (Redfin, as of November 19, 2026) in Sumner County, Hendersonville sellers facing an estate, a divorce, or a relocation often value certainty over a drawn-out listing. Joshua buys as-is across the lake corridor and prices off real Hendersonville comps.",
    faqs: [
      {
        q: 'Do you buy older lakefront homes in Hendersonville that need work?',
        a: "Yes. Many of Hendersonville's Old Hickory Lake homes are older and need updating, which can stall a traditional listing. Joshua buys them as-is — including dock, seawall, and deferred-maintenance situations — and reflects both the lake value and condition in the offer.",
      },
      {
        q: 'I’m going through a divorce — can you close quickly and cleanly on our Hendersonville home?',
        a: "Yes. Divorce sales call for speed and neutrality, and a cash close avoids the prolonged showings and uncertainty of a listing. Joshua coordinates with both parties and the closing attorney so proceeds are divided cleanly per your agreement, often within a couple of weeks.",
      },
      {
        q: 'How fast can a Hendersonville cash sale close?',
        a: "As little as 7 days, or on your timeline. With no lender or appraisal, the title attorney clears title — including any liens or back taxes — and schedules closing, usually within the same week you accept the offer.",
      },
    ],
  },
  'columbia-tn': {
    slug: 'columbia-tn',
    areas:
      'Historic Downtown Columbia, the Downtown Columbia Historic District, North Columbia / Carters Creek (Spring Hill-Adjacent), Sunnyside, The Crossings, and Bear Creek',
    headline: {
      lead: 'Sell Your House Fast',
      accent: 'in Columbia, TN.',
    },
    localHeading: 'We Buy Houses in Columbia',
    situationsHeading: 'When you need to sell your house fast in Columbia',
    faqHeading: 'Sell your house for cash in Columbia, TN',
    sellerFaqHeading: 'Columbia seller FAQ',
    contentUpdated: '2026-12-30',
    countySection: {
      eyebrow: 'Maury County',
      heading: 'The courthouse, the streets, and the county edges',
      paragraphs: [
        [
          'Columbia is the seat of Maury County, and the Maury County Courthouse stands on the Square in the ',
          {
            href: '/neighborhoods/downtown-columbia-historic-district-tn',
            label: 'Downtown Columbia Historic District',
          },
          '. An inherited house here is a county-court question before it is a listing question. In Tennessee, probate is handled at the county level — the court in the county where the person lived. Often the authority to sign has to be in place before a sale, even if the estate is not fully closed, and sometimes the court approves the sale itself. Joshua Fink is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008. He is not a probate attorney. A Tennessee probate attorney confirms who can sign. The cash contract can wait on that authority. The longer walk-through already published on this site is ',
          {
            href: '/blog/selling-inherited-house-nashville-tennessee',
            label: 'selling an inherited house in Middle Tennessee',
          },
          '.',
        ],
        [
          'Sellers recognize Columbia by the street. Every closed Columbia sale in the Tennessee closing file is in ZIP 38401, the ZIP on the Columbia city record. Streets that appear more than once are East 17th Street, Hickman Street, Mooresville Pike, Dimple Court, Lynn Drive, and Scribner Avenue. The 2026 Columbia closings are on Hampton Road, Lakeside Drive, Transit Avenue, Porter Circle, Brown Street, and Shady Drive. The same rows, with sold price and month, are listed below and on ',
          { href: '/sold#columbia', label: 'the Columbia closings' },
          '.',
        ],
        [
          "Spring Hill is the north edge, and it straddles Williamson County and Maury County. The Spring Hill citywide median is $501,321, with 67 days on market and $233.51 per square foot, down 9.67% year over year (Redfin, as of November 19, 2026). Columbia's citywide median is $354,753, with 75 days on market and $199.73 per square foot, down 1.43% year over year (Redfin, as of November 19, 2026). Those are citywide figures, not a price for one street. Neighborhood guides filed under Maury County on the Spring Hill side are ",
          { href: '/neighborhoods/harvest-point-spring-hill-tn', label: 'Harvest Point' },
          ' off Cleburne Road, ',
          { href: '/neighborhoods/port-royal-estates-spring-hill-tn', label: 'Port Royal Estates' },
          ' and ',
          { href: '/neighborhoods/dartford-spring-hill-tn', label: 'Dartford' },
          ' off Port Royal Road (both guides say some addresses cross into Williamson County), ',
          { href: '/neighborhoods/reserve-at-port-royal-spring-hill-tn', label: 'The Reserve at Port Royal' },
          ' off Reserve Boulevard, and ',
          { href: '/neighborhoods/hampton-springs-spring-hill-tn', label: 'Hampton Springs' },
          ' off Kedron Road. The Spring Hill rows in the closing file are ZIP 37174, on Greens Mill Road, Nealcrest Circle, and Kedron Road. A Spring Hill address is priced on the ',
          { href: '/cash-offer/spring-hill-tn', label: 'Spring Hill cash-offer page' },
          " because those comps are not Columbia's.",
        ],
        [
          'The closing file also has Mount Pleasant sales — the Mt. Pleasant edge — all in ZIP 38474, on 1st Avenue and Lawrenceburg Highway. Price a Mount Pleasant house, or any other Maury County address that is not a Spring Hill comp, from the address itself. Start with the form on this page.',
        ],
      ],
    },
    marketNote:
      'A Columbia cash sale depends on the block. Historic Downtown Columbia wraps the Maury County Courthouse square — antebellum, Victorian, and Craftsman houses, with the James K. Polk Home and the Arts District a short walk off the Square. The Columbia Commercial Historic Downtown District was listed on the National Register of Historic Places in 1984. The Downtown Columbia Historic District is the original street grid along the Duck River and Riverwalk Park; Columbia holds Mule Day there each April. North of town, North Columbia / Carters Creek (Spring Hill-Adjacent) follows Carters Creek Pike and US-31 toward Spring Hill, including Reserve at Silver Springs, Overlook at Carters Creek, and Carters Station, roughly six miles from the GM Spring Hill assembly plant. Joshua also buys in Sunnyside, The Crossings, along Bear Creek Pike, and in newer subdivisions off James Campbell Blvd. In-town addresses are commonly in Maury County Public Schools. Confirm the current zone for the specific address.',
    intro:
      'Need to sell your house fast in Columbia, TN? A cash offer is for the seller who needs a date more than a perfect retail price. That includes a divorce, an inherited house, a relocation, a home you want to sell as-is, or any timeline that cannot wait on showings. Use the form on this page — the same cash-offer request Joshua reviews himself — and you will have a fair, no-obligation number within 24 hours.',
    localAngle:
      "Columbia's median sits around $354,753 (Redfin, as of November 19, 2026), and homes are averaging about 75 days on market. That wait is why cash is a real option here: historic houses near the Square often need systems work a retail buyer will not take on, and repair bills eat more of a listing in an attainable Maury County price band than they do in Williamson County. Maury County was Tennessee's #2 fastest-growing county by percentage from 2024 to 2025 (Maury Alliance), so the equity is real — Joshua prices it off current Maury County comps, buys as-is, and will also show you a traditional listing net if the house is ready and you can wait.",
    seo: {
      title: 'Fair Cash Offer | Sell House Fast Columbia TN',
      description:
        'Fair cash offer or listing option in Columbia, TN. No repairs, close on your timeline. Compass broker, licensed since 2008. Call 615-551-2727.',
      ogTitle: 'Fair Cash Offer | Sell House Fast Columbia TN',
      ogDescription:
        'Fair cash offer or listing option in Columbia, TN. No repairs, close on your timeline. Compass broker, licensed since 2008. Call 615-551-2727.',
      proof: '39 Columbia listings since 2022, median 15 days on market.',
      absoluteTitle: true,
      keywords: [
        'sell house fast Columbia TN',
        'sell house fast Columbia',
        'sell my house Columbia',
        'sell house for cash Columbia TN',
        'cash offer on house Columbia TN',
        'cash offers for homes Columbia TN',
        'cash home buyers Columbia TN',
        'cash offer Columbia TN',
        'Columbia TN cash offer',
        'sell my house fast Columbia TN',
        'sell my house fast Columbia',
        'we buy houses Columbia TN',
        'cash home buyer Columbia',
        'sell house as-is Columbia TN',
        'Joshua Fink',
      ],
      eyebrow: 'Columbia, TN · Cash Offer',
    },
    differentiator:
      'Search results for a Columbia cash offer are full of out-of-town "we buy houses" sites. Joshua is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate — 218+ five-star reviews, and he has been licensed since 2008 in Middle Tennessee. He can buy your Columbia home for cash or list it, and he shows you both numbers in writing before you choose.',
    compareNote:
      'Columbia homes are averaging about 75 days on market, with a citywide median around $354,753 (Redfin, as of November 19, 2026). Listing can still net more on a move-in-ready house if you can wait. If you need to sell your house fast in Columbia — as-is, or on a date you can plan around — cash is the certain close. Same licensed broker either way.',
    situationDetails: [
      {
        id: 'inherited',
        heading: 'Selling an inherited house in Columbia',
        body: 'Many of the Columbia houses that fit a cash sale are family homes held for decades, especially around Historic Downtown Columbia and the Downtown Columbia Historic District. Heirs are often out of state, the house needs work, and nobody wants to run a renovation or a cleanout from another city. Joshua buys inherited homes as-is — leftover belongings included — and the closing attorney coordinates title around probate. You can sign remotely.',
      },
      {
        id: 'divorce',
        heading: 'Selling a Columbia house during a divorce',
        body: 'When the house is the last asset two people share, a long listing means more showings, more disagreement, and more months of carrying costs. A Columbia cash close is one written offer and one closing date. Joshua coordinates with both parties and the closing attorney so proceeds split per your agreement, often within a couple of weeks.',
      },
      {
        id: 'relocation',
        heading: 'Relocating out of Columbia',
        body: "Job moves land here from both directions. Maury Regional Health is headquartered in Columbia (3,000+ employees), GM and Ultium Cells are still growing in neighboring Spring Hill, and a Nashville commute on I-65 is about 45 minutes depending on traffic — until a transfer means you cannot keep the house. Joshua can close in as little as 7 days, including if you have already left town. Newer pockets such as North Columbia / Carters Creek (Spring Hill-Adjacent) are in range the same as older in-town houses.",
      },
      {
        id: 'as-is',
        heading: 'As-is, historic, or major repairs',
        body: 'Antebellum and Victorian houses near the Square, and plenty of mid-century homes farther out, need roof, electrical, foundation, or systems work that a retail buyer will walk past. Some downtown parcels also sit in a historic overlay, which can slow exterior work even when you are willing to spend. You do not have to restore the house to sell it. Joshua buys completely as-is and prices condition into the offer up front. Selling as-is still means disclosing known material defects; it means you are not paying to fix them.',
        href: '/blog/sell-house-as-is-middle-tennessee',
        linkLabel: 'What selling as-is actually means',
      },
      {
        id: 'speed',
        heading: 'You need a closing date, not another month of showings',
        body: 'Columbia homes are averaging about 75 days on market (Redfin, as of November 19, 2026). A cash sale skips the lender, the appraisal, and the showing calendar. You get a no-obligation offer within 24 hours and can close in as little as 7 days — or later, if you still need time to move. Start with the form on this page.',
        href: '#cash-offer-form',
        linkLabel: 'Get your Columbia cash offer',
      },
    ],
    relatedReading: [
      { href: '/sell/columbia-tn', label: 'Free Columbia home valuation' },
      { href: '/buy/columbia-tn', label: 'Homes for sale in Columbia' },
      { href: '/market/columbia-tn', label: 'Columbia housing market' },
      { href: '/cash-offer', label: 'Middle Tennessee cash-offer hub' },
      { href: '/cash-offer/nashville-tn', label: 'Nashville cash offer' },
      { href: '/blog/cash-offer-vs-ibuyer-vs-listing-middle-tennessee', label: 'Cash offer vs. iBuyer vs. listing' },
    ],
    faqs: [
      {
        q: 'How do I sell my house fast in Columbia?',
        a: 'Request a cash offer on this page if you need a date more than a listing. You will have a no-obligation number within 24 hours and can close in as little as 7 days, as-is, with no showings and no commissions. That is the practical way to sell your house fast in Columbia, and to sell your house for cash in Columbia, TN, when repairs or a 75-day listing wait will not work (Redfin, as of November 19, 2026). Joshua is a licensed Compass broker (TREC #351484), licensed since 2008. Call or text 615-551-2727.',
      },
      {
        q: 'How fast can I sell my house for cash in Columbia, TN?',
        a: 'You will have a no-obligation cash offer within 24 hours, and you can close in as little as 7 days. There is no lender, appraisal, or inspection-repair loop — a Tennessee title attorney clears title and schedules closing, usually within the same week you accept. If you need more time to move, Joshua closes on your date instead.',
      },
      {
        q: 'Can I sell my Columbia house as-is without repairs or showings?',
        a: 'Yes. Zero repairs, zero cleaning, zero showings. Joshua buys Columbia houses completely as-is, including roof, HVAC, foundation, water damage, and dated historic homes near the Square. Condition is priced into the offer. You still disclose known material defects; you just do not pay to fix them.',
      },
      {
        q: 'Do you buy historic or older homes in downtown Columbia?',
        a: 'Yes. Columbia has a deep stock of older and historic houses, including around Historic Downtown Columbia, that often need significant updating. Joshua buys them as-is — foundation, electrical, or roof issues included — so you do not have to restore the house, or clear historic-overlay design review, before you can sell.',
      },
      {
        q: 'I inherited a Columbia home and I live out of state — can I still sell?',
        a: 'Yes. Out-of-state heirs can sell a Columbia home this way without being in town. Joshua and the closing attorney coordinate probate and title; you sign remotely. You do not have to fly in, empty the house, or make repairs. If the estate is still in probate, the contract can wait on the court.',
      },
      {
        q: 'I am going through a divorce — can you close on our Columbia house?',
        a: 'Yes. A cash close avoids months of showings while a marriage is ending. Joshua coordinates with both parties and the closing attorney so proceeds split per your agreement, often within a couple of weeks.',
      },
      {
        q: 'I got relocated — can you close fast on my Columbia home?',
        a: 'Yes. Relocation is a common reason Columbia owners sell for cash, whether the job is at Maury Regional Health in town, at the plants in Spring Hill, or back toward Nashville. Joshua can close in as little as 7 days so you are not carrying the house from out of state or rushing a traditional listing you cannot attend.',
      },
      {
        q: 'I am behind on my mortgage in Columbia — can a cash sale help?',
        a: 'Often, yes. If you are behind or facing foreclosure, a fast cash close can pay off the lender and protect remaining equity and credit. The earlier you reach out, the more options exist — including a short sale if you owe more than the home is worth. Joshua has negotiated these with most major Tennessee lenders.',
      },
      {
        q: 'How does a cash offer compare with listing my Columbia home?',
        a: "A cash offer typically runs 70–85% of after-repair value. You trade some retail price for speed and certainty. In Columbia's $354,753 market (Redfin, as of November 19, 2026), homes average about 75 days on market, and repair costs on an older house often consume the gap between cash and a list price. For a move-in-ready home you can wait on, listing usually nets more. Joshua will lay out both numbers before you choose.",
      },
      {
        q: 'What if my Columbia house is already listed with an agent?',
        a: 'If you are under a listing agreement, you may still owe your agent a commission on a private sale — check the contract first. Joshua is a licensed broker, so he can talk with your listing agent directly or wait until the listing expires. He will not ask you to break an agreement.',
      },
      {
        q: 'Do you buy houses in Columbia, TN?',
        a: 'Yes. Joshua buys houses for cash across Columbia and Maury County, as-is, with a no-obligation offer within 24 hours and a close in as little as 7 days. He is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008. If a traditional listing would net more, he shows you that number too.',
      },
    ],
    sellerFaqs: [
      {
        q: 'Which Columbia neighborhoods do you buy houses in?',
        a: 'All of them. That includes Historic Downtown Columbia, the Downtown Columbia Historic District, North Columbia / Carters Creek toward Spring Hill, Sunnyside, The Crossings, Bear Creek Pike, and newer subdivisions off James Campbell Blvd. Condition does not disqualify a house. The offer is as-is, with a no-obligation number within 24 hours.',
      },
      {
        q: 'Who writes a cash offer on a Columbia house?',
        a: 'Joshua Fink does. He is a licensed Tennessee Affiliate Broker (TREC #351484) with Compass Real Estate, licensed since 2008, with 40+ homes a year in Middle Tennessee. The offer comes from him, not an out-of-town we-buy-houses call center. Office: 8119 Isabella Lane Suite 105, Brentwood, TN 37027. Call or text 615-551-2727.',
      },
      {
        q: 'Can I sell a Columbia house for cash and buy another Middle Tennessee home?',
        a: 'Yes. Joshua is the same Compass broker on both sides. A Columbia cash sale can close in as little as 7 days, which helps when the next house is in Spring Hill, Franklin, Nashville, or another Middle Tennessee city he covers. If the Columbia house is move-in-ready and you can wait, he will also show you a traditional listing net before you choose.',
      },
      {
        q: 'Do you buy houses near Columbia Central High and in other Maury County school zones?',
        a: 'Yes. The school zone does not decide whether he will make an offer. In-town Columbia addresses are commonly in Maury County Public Schools. Neighborhood guides on this site associate parts of downtown with Columbia Central High, and some North Columbia subdivisions with the Spring Hill attendance zone. Confirm the current zone for the address with the district.',
      },
      {
        q: 'My house is on the Columbia side of Spring Hill. Which page do I use?',
        a: 'If the address is Columbia — including North Columbia / Carters Creek, which sits toward Spring Hill — start on this page. Spring Hill, including the Maury County side of Spring Hill, has its own cash-offer page because the comps are different. Either way you get a no-obligation offer within 24 hours and can close in as little as 7 days.',
      },
    ],
  },
  'mount-juliet-tn': {
    slug: 'mount-juliet-tn',
    areas: 'Providence, Nichols Vale, Willoughby Station, Del Webb Lake Providence, and Wright Farms',
    seo: {
      title: cashOfferDocumentTitle('Mount Juliet'),
      description:
        'Mount Juliet homes average 69 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Mount Juliet'),
      ogDescription:
        'Mount Juliet homes average 69 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Call 615-551-2727.',
      absoluteTitle: true,
      eyebrow: 'Mount Juliet, TN · Cash Offer',
    },
    intro:
      "Mount Juliet is one of Wilson County's hottest markets, but newer subdivisions set a high bar for condition. If your home is older, an inherited property, or you need to relocate fast, a cash offer lets you sell as-is without competing against new construction.",
    localAngle:
      "With a $584,593 median (Redfin, as of November 19, 2026), Mount Juliet homes hold strong equity — but the market favors move-in-ready inventory in Providence and Willoughby Station. A cash sale converts your equity now, with no repairs and no showings, on whatever timeline you need.",
    faqs: [
      {
        q: 'Can I sell an older Mount Juliet home for cash against the newer subdivisions?',
        a: "Yes — that's a classic cash scenario here. Mount Juliet buyers favor newer homes in Providence and Nichols Vale, which can leave an older property sitting if listed as-is. Joshua makes a fair cash offer on the home as it stands, so you don't renovate to compete.",
      },
      {
        q: 'Do you buy 55+ / Del Webb homes in Mount Juliet?',
        a: "Yes. Del Webb Lake Providence and similar 55+ homes are frequent cash sales, often tied to downsizing, health moves, or estates. Joshua buys as-is and can build a flexible timeline — including a rent-back if you need time to transition.",
      },
      {
        q: 'How fast can a Mount Juliet cash sale close?',
        a: "As little as 7 days. No lender, appraisal, or inspection-repair negotiation — the title attorney clears title and schedules closing, typically within the same week you accept. Need more time? Joshua builds the timeline around you.",
      },
    ],
  },
  'lebanon-tn': {
    slug: 'lebanon-tn',
    areas: 'Spence Creek, Hunters Point, Kensington, the Five Oaks area, and downtown Lebanon',
    seo: {
      title: cashOfferDocumentTitle('Lebanon'),
      description:
        'Lebanon homes average 74 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Cash offer in 24 hrs. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Lebanon'),
      ogDescription:
        'Lebanon homes average 74 days on market (Redfin). Compass broker, licensed since 2008, not an out-of-state wholesaler. Cash offer in 24 hrs. Call 615-551-2727.',
      absoluteTitle: true,
      eyebrow: 'Lebanon, TN · Cash Offer',
    },
    intro:
      "Lebanon offers affordable Wilson County living with room to grow. If your home needs work, sits on acreage that's hard to maintain, or you're settling an estate, a cash offer lets you sell as-is and close on your schedule.",
    localAngle:
      "At a $419,708 median (Redfin, as of November 19, 2026), Lebanon mixes subdivisions with rural acreage, and many sellers value a simple, certain exit over a drawn-out listing. Joshua buys as-is — including homes on land and properties needing major repairs — and prices off real Wilson County comps.",
    faqs: [
      {
        q: 'Do you buy homes on acreage or farmland near Lebanon?',
        a: "Yes. Lebanon and the surrounding Wilson County area still have rural tracts and farmland, and Joshua buys homes on acreage as-is — including outbuildings, barns, and land that's become hard to maintain. The offer reflects the home and the land together.",
      },
      {
        q: 'Can I sell a Lebanon house that needs major repairs for cash?',
        a: "Yes. Roof, HVAC, foundation, water damage, code violations — Joshua buys completely as-is across Wilson County. You spend nothing on repairs; condition is factored into the offer and the cleanup is handled after closing.",
      },
      {
        q: 'How fast can I get a cash offer on my Lebanon home?',
        a: "Within 24 hours of telling Joshua about the property, with a close in as little as 7 days. There's no lender or appraisal to wait on — just the title attorney clearing title and scheduling closing on your timeline.",
      },
    ],
  },
  'smyrna-tn': {
    slug: 'smyrna-tn',
    areas: 'Stewarts Creek, Lee Crossing, Woodmont, Autumn Ridge, and downtown Smyrna',
    intro:
      "Smyrna's affordability and Nissan-anchored job base keep it moving, but plenty of homes here need work or belong to owners relocating fast. A cash offer lets you sell as-is — no repairs, no showings, no waiting on a buyer's loan.",
    localAngle:
      "With a $400,194 median (Redfin, as of November 19, 2026) in Rutherford County, Smyrna is a value market where relocation and speed often drive sales. Joshua buys as-is — including homes near the Nissan plant tied to job moves, inherited properties, and homes needing major repairs — and prices off real local comps.",
    localHeading: 'Cash Home Buyers in Smyrna',
    contentUpdated: '2026-11-19',
    seo: {
      title: cashOfferDocumentTitle('Smyrna'),
      description:
        '2 Smyrna and 5 La Vergne listings since 2021 (median 8 days) vs an 82-day Smyrna median (Redfin). Compass broker, licensed since 2008. Call 615-551-2727.',
      ogTitle: cashOfferDocumentTitle('Smyrna'),
      ogDescription:
        '2 Smyrna and 5 La Vergne listings since 2021 (median 8 days) vs an 82-day Smyrna median (Redfin). Compass broker, licensed since 2008. Call 615-551-2727.',
      proof: '2 Smyrna listings since 2021, plus 5 in La Vergne, median 8 days on market.',
      absoluteTitle: true,
      eyebrow: 'Smyrna, TN · Cash Offer',
    },
    countySection: {
      eyebrow: 'Rutherford County',
      heading: 'The Nissan plant and Smyrna’s cash sales',
      paragraphs: [
        [
          'Smyrna is in Rutherford County. It is anchored by the Nissan Smyrna Vehicle Assembly Plant, the largest single-site auto plant in North America — producing roughly 640,000 vehicles a year and employing about 8,000 workers as the town’s largest employer. Smyrna climbed from 53,070 residents at the 2020 Census to an estimated 57,000+ in 2026, and the city page calls it the largest town in Tennessee. The citywide median sale price is $400,194, with 82 days on market and $210.94 per square foot, down 4.69% year over year (Redfin, as of November 19, 2026).',
        ],
        [
          'Guides on this site cover ',
          { href: '/neighborhoods/preserve-at-stewart-creek-smyrna-tn', label: 'Preserve at Stewart Creek' },
          ' and ',
          { href: '/neighborhoods/woodmont-smyrna-tn', label: 'Woodmont' },
          ', plus Stewarts Creek, Lee Crossing, Autumn Ridge, and downtown Smyrna. Relocation tied to the plant is a common cash sale. Citywide numbers are on the ',
          { href: '/market/smyrna-tn', label: 'Smyrna market report' },
          '. A traditional listing starts on the ',
          { href: '/sell/smyrna-tn', label: 'Smyrna sell page' },
          '.',
        ],
      ],
    },
    faqs: [
      {
        q: 'I’m relocating for a job at Nissan — can you close fast on my Smyrna home?',
        a: "Yes. Job relocation tied to the Nissan plant and broader Rutherford County employment is a common reason Smyrna owners sell for cash. Joshua can close in as little as 7 days so you're not carrying the home or rushing a traditional listing from out of state.",
      },
      {
        q: 'Can I sell my Smyrna house as-is without repairs or showings?',
        a: "Yes. Zero repairs, zero cleaning, zero showings. Joshua buys completely as-is across Smyrna, so a worn or dated home that would struggle on the open market sells just as easily — and often nets comparably after you account for repair costs.",
      },
      {
        q: 'How does a cash offer compare to listing my Smyrna home traditionally?',
        a: "A cash offer typically runs 70–85% of after-repair value — you trade some retail price for speed and certainty. For a turnkey Smyrna home with time to wait, listing may net more. For a dated, inherited, or time-sensitive property, the cash route often nets more after repairs and carrying costs. Joshua will lay out both paths.",
      },
      {
        q: 'Do cash home buyers in Smyrna buy houses near the Nissan plant?',
        a: 'Yes. Relocation tied to the Nissan Smyrna plant is a common reason owners sell for cash. Joshua buys as-is across Rutherford County, including Stewarts Creek, Lee Crossing, Woodmont, Autumn Ridge, and downtown Smyrna, with an offer within 24 hours and a close in as little as 7 days.',
      },
    ],
  },
  'la-vergne-tn': {
    slug: 'la-vergne-tn',
    areas: 'Lake Forest, Woodland Hills, the Stones River Road area, Amsterdam, and central La Vergne',
    intro:
      "La Vergne is one of the most affordable doorways into Rutherford County, popular with commuters and investors. If your home needs work, is a tired rental, or you need to move quickly, a cash offer lets you sell as-is and close fast.",
    localAngle:
      "At a $372,241 median (Redfin, as of November 19, 2026), La Vergne sees a lot of rental and commuter inventory where speed beats squeezing the last dollar. Joshua buys as-is, including tenant-occupied homes and properties needing major repairs, priced off real Rutherford County comps.",
    faqs: [
      {
        q: 'Can you buy my La Vergne rental property with tenants in place?',
        a: "Yes. La Vergne has a lot of investor-owned and tenant-occupied homes, and Joshua buys them with tenants in place — no eviction, no turn, no waiting for a lease to end. You exit the property and the landlord responsibilities in one closing.",
      },
      {
        q: 'How fast can I sell my La Vergne house for cash?',
        a: "As little as 7 days. With no lender, appraisal, or inspection-repair negotiation, a La Vergne cash sale skips the delays that stall traditional closings — the title attorney clears title and schedules closing, usually within the same week you accept.",
      },
      {
        q: 'Do you buy La Vergne homes that need major repairs?',
        a: "Yes — completely as-is. Roof, HVAC, foundation, water or fire damage, code violations. Joshua factors condition into the offer and handles cleanup after closing, so you spend nothing getting the home ready and skip the showings entirely.",
      },
    ],
  },
}

export type CashOfferCity = CashOfferCityContent & {
  name: string
  displayName: string
  county: string
  schemaCity: string
  schemaState: string
  schemaZip: string
  medianPrice: string
  medianPriceNum: number
}

/** Merge cash-offer prose with the suburb base facts. Returns undefined if either is missing. */
export function getCashOfferCity(slug: string): CashOfferCity | undefined {
  const content = cityContent[slug]
  const suburb = getSuburb(slug)
  if (!content || !suburb) return undefined
  // Prose in this file still says 615-551-2727. rewriteCashOfferProse swaps
  // that for CASH_OFFER_PHONE when the cash-offer line is different, and
  // returns this object unchanged while the two numbers match.
  return rewriteCashOfferProse({
    ...content,
    name: suburb.name,
    displayName: suburb.displayName,
    county: suburb.county,
    schemaCity: suburb.schemaCity,
    schemaState: suburb.schemaState,
    schemaZip: suburb.schemaZip,
    medianPrice: suburb.medianPrice,
    medianPriceNum: suburb.medianPriceNum,
  })
}

export function getAllCashOfferCitySlugs(): string[] {
  return Object.keys(cityContent)
}

// Single source of truth for when the cash-offer city prose (intro, localAngle,
// FAQs) was last reviewed. Mirrors `marketStatsLastUpdated` in lib/suburbs.ts —
// update when refreshing this file's content. Feeds the WebPage `dateModified`
// on /cash-offer/[city], a freshness signal these pages previously lacked.
export const cashOfferContentLastUpdated = '2026-11-19'

/** Hub page /cash-offer proof block and FAQ were refreshed on this day. */
export const cashOfferHubLastUpdated = '2026-12-07'

/** Lightweight list for nav/grid linking (slug + display name), in declared order. */
export function getCashOfferCityLinks(): Array<{ slug: string; name: string }> {
  return Object.keys(cityContent)
    .map((slug) => {
      const s = getSuburb(slug)
      return s ? { slug, name: s.name } : null
    })
    .filter((x): x is { slug: string; name: string } => x !== null)
}

export type ResolvedCashOfferSeo = {
  title: string
  description: string
  ogTitle: string
  ogDescription: string
  keywords: string[]
  eyebrow: string
  absoluteTitle: boolean
  proof?: string
}

/**
 * Seller-side links from /compare pages into a cash-offer city page.
 * Franklin, Brentwood, and Columbia already have their own sentences in
 * app/compare/[pair]/page.tsx. These cover the other cash-offer cities.
 */
export const cashOfferCompareAsides: Array<{
  slug: string
  href: string
  before: string
  label: string
  after: string
}> = [
  {
    slug: 'nashville-tn',
    href: '/cash-offer/nashville-tn',
    before: 'Selling in Nashville instead of buying? See ',
    label: 'we buy houses in Nashville',
    after: '.',
  },
  {
    slug: 'murfreesboro-tn',
    href: '/cash-offer/murfreesboro-tn',
    before: 'Already own in Murfreesboro and need a date more than a listing? You can ',
    label: 'sell your Murfreesboro house for cash',
    after: '.',
  },
  {
    slug: 'gallatin-tn',
    href: '/cash-offer/gallatin-tn',
    before: 'Selling in Gallatin? You can ',
    label: 'sell your house fast in Gallatin, TN',
    after: '.',
  },
  {
    slug: 'spring-hill-tn',
    href: '/cash-offer/spring-hill-tn',
    before: 'Selling in Spring Hill instead of buying? You can ',
    label: 'sell your Spring Hill house fast',
    after: '.',
  },
  {
    slug: 'lebanon-tn',
    href: '/cash-offer/lebanon-tn',
    before: 'Already own in Lebanon and need to sell as-is? Start with a ',
    label: 'cash offer in Lebanon, TN',
    after: '.',
  },
  {
    slug: 'smyrna-tn',
    href: '/cash-offer/smyrna-tn',
    before: 'Selling in Smyrna? See ',
    label: 'cash home buyers in Smyrna',
    after: '.',
  },
  {
    slug: 'mount-juliet-tn',
    href: '/cash-offer/mount-juliet-tn',
    before: 'Already own in Mount Juliet and need a date more than a listing? Start with a ',
    label: 'Mount Juliet cash offer',
    after: '.',
  },
  {
    slug: 'thompsons-station-tn',
    href: '/cash-offer/thompsons-station-tn',
    before: "Already own in Thompson's Station? Start with a ",
    label: "Thompson's Station cash offer",
    after: '.',
  },
  {
    slug: 'nolensville-tn',
    href: '/cash-offer/nolensville-tn',
    before: 'Selling in Nolensville instead of buying? Start with a ',
    label: 'Nolensville cash offer',
    after: '.',
  },
]

/** Shared template strings, with optional per-city SEO overrides. */
export function cashOfferSeo(city: CashOfferCity): ResolvedCashOfferSeo {
  return {
    title: city.seo?.title ?? `Sell My House Fast ${city.displayName} | Cash Offer in 24 Hours`,
    description:
      city.seo?.description ??
      `Sell your ${city.name} house fast for cash — any condition, any situation. Fair cash offer in 24 hours, close in as little as 7 days. No repairs, no commissions, no fees. Serving all of ${city.county}.`,
    ogTitle: city.seo?.ogTitle ?? `We Buy Houses ${city.name}, TN — Cash Offer in 24 Hours`,
    ogDescription:
      city.seo?.ogDescription ??
      `Get a fair cash offer on your ${city.name} home in 24 hours. No repairs, no commissions, no hassle. Close in as little as 7 days.`,
    keywords: city.seo?.keywords ?? [
      `sell my house fast ${city.name} TN`,
      `we buy houses ${city.name} TN`,
      `cash home buyer ${city.name}`,
      `cash offer for my home ${city.name}`,
      `sell house as-is ${city.name}`,
      `sell my ${city.name} house for cash`,
      `cash for homes ${city.name} TN`,
      'Joshua Fink',
    ],
    eyebrow: city.seo?.eyebrow ?? `${city.county} · Cash Home Buyers`,
    absoluteTitle: city.seo?.absoluteTitle ?? false,
    proof: city.seo?.proof,
  }
}

/** City landing when one exists; otherwise the cash-offer hub. */
export function cashOfferPath(slug: string): string {
  return getCashOfferCity(slug) ? `/cash-offer/${slug}` : '/cash-offer'
}
