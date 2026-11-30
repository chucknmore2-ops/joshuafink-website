import CountySellerListings from '@/components/CountySellerListings'
import { franklinSellerPageDomComparison } from '@/lib/franklin-seller-page-sales'
import {
  franklinSellerListings,
  franklinSellerListingsSummary,
  recentFranklinSellerListings,
} from '@/lib/franklin-seller-listings'

/**
 * Seller-side Franklin closings on /sell/franklin-tn.
 * Same catalog and buyer-page options as /buy/franklin-tn: street, city,
 * sold month, and days on market. No prices.
 */
export default function FranklinSellerPageSales() {
  const rows = recentFranklinSellerListings()

  return (
    <CountySellerListings
      county="Franklin"
      heading="Joshua's recent Franklin sales"
      headingId="franklin-seller-page-sales"
      sellHref="/sell/franklin-tn"
      cashOfferHref="/cash-offer/franklin-tn"
      callCta="sell-franklin-sales-call"
      showPrices={false}
      rows={rows}
      summary={franklinSellerListingsSummary()}
      total={franklinSellerListings.length}
      note={franklinSellerPageDomComparison()}
    />
  )
}
