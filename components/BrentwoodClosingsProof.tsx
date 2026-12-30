import Link from 'next/link'
import { cityClosingProof } from '@/lib/closings'
import { brentwoodCashOfferClosings } from '@/lib/brentwood-neighborhood-sales'

/**
 * Brentwood, TN rows from the Tennessee closing file behind /sold.
 * Street and city only — no house numbers, prices, or client names.
 */
export default function BrentwoodClosingsProof() {
  const sales = brentwoodCashOfferClosings()
  const sold = cityClosingProof('Brentwood')
  const closingWord = sales.length === 1 ? 'closing' : 'closings'

  return (
    <section
      aria-labelledby="brentwood-closings-proof"
      className="bg-white border-b border-neutral-200"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-3">
          Williamson County · Closed Tennessee sales
        </p>
        <h2
          id="brentwood-closings-proof"
          className="text-2xl sm:text-3xl font-black text-black tracking-tight"
        >
          Recent Brentwood, TN sales
        </h2>
        <p className="text-neutral-700 text-base leading-relaxed mt-4">
          These are the {sales.length} Brentwood, TN {closingWord} in Joshua Fink&apos;s Tennessee MLS record. They come from the same file as the Recent Closings page. Each line is the street and the city. A street is listed again when more than one closing is on it.
        </p>
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200 mt-8">
          {sales.map((sale, index) => (
            <li key={`${sale.label}-${index}`} className="py-3">
              <p className="text-sm font-black text-black">{sale.label}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5">
          <Link
            href={sold.href}
            className="text-sm font-semibold text-black underline underline-offset-4"
          >
            See homes Josh has sold in Brentwood →
          </Link>
        </p>
      </div>
    </section>
  )
}
