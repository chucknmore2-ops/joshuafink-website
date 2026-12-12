import Link from 'next/link'
import CountySellerListings from '@/components/CountySellerListings'
import TrackedTelLink from '@/components/TrackedTelLink'
import { cashOfferPath } from '@/lib/cash-offer-cities'
import {
  sellCityMarketProofCopy,
  type SellCitySalesProof,
} from '@/lib/sell-city-page'
import type { Suburb } from '@/lib/suburbs'

/**
 * Seller-page sales proof for cities other than Franklin.
 * Street and city only. Prices stay off this page.
 */
export function SellCitySalesProof({ proof }: { proof: SellCitySalesProof }) {
  return (
    <CountySellerListings
      county={proof.county}
      heading={proof.heading}
      headingId={proof.headingId}
      sellHref={proof.sellHref}
      cashOfferHref={proof.cashOfferHref}
      callCta={proof.callCta}
      showPrices={false}
      rows={proof.rows}
      summary={proof.summary}
      total={proof.total}
      note={
        <>
          <p>{proof.note}</p>
          {proof.aside ? (
            <p className="mt-3">
              {proof.aside.text}{' '}
              <Link href={proof.aside.href} className="font-semibold text-black underline underline-offset-4">
                {proof.aside.label}
              </Link>
              .
            </p>
          ) : null}
        </>
      }
    />
  )
}

/**
 * Cities with no city-specific closed-sales catalog. Redfin citywide figures
 * plus the Middle Tennessee record. No borrowed sales count.
 */
export function SellCityMarketProof({ suburb }: { suburb: Suburb }) {
  const copy = sellCityMarketProofCopy(suburb)
  return (
    <section aria-labelledby={`${suburb.slug}-market-proof`} className="bg-white border-b border-neutral-200">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
          Redfin citywide · {suburb.name}
        </p>
        <h2 id={`${suburb.slug}-market-proof`} className="text-2xl sm:text-3xl font-black text-black tracking-tight">
          {copy.heading}
        </h2>
        <p className="text-neutral-700 text-base leading-relaxed mt-4">{copy.body}</p>
        <p className="text-neutral-700 text-base leading-relaxed mt-3">
          <a href="#valuation-form" className="font-semibold text-black underline underline-offset-4">
            Get a free {suburb.name} valuation and net sheet
          </a>
          {' or compare a '}
          <Link
            href={cashOfferPath(suburb.slug)}
            className="font-semibold text-black underline underline-offset-4"
          >
            24-hour cash offer in {suburb.name}
          </Link>
          . Call or text{' '}
          <TrackedTelLink
            href="tel:6155512727"
            className="font-semibold text-black underline underline-offset-4"
            aria-label="Call Joshua at 615-551-2727"
            data-cta={`sell-${suburb.slug}-market-proof-call`}
          >
            615-551-2727
          </TrackedTelLink>
          .
        </p>
        <p className="mt-4">
          <Link
            href="/blog/cost-to-sell-home-tennessee-2026-net-sheet"
            className="text-sm font-semibold text-black underline underline-offset-4"
          >
            How a Tennessee net sheet works
          </Link>
        </p>
      </div>
    </section>
  )
}
