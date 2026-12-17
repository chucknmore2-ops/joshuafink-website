// Inventory that is safe to show and announce.
//
// lib/listings.ts and lib/sold-listings.ts are rewritten by the Compass sync.
// The sync drops held addresses before it writes, and this module drops them
// again so a file generated before the hold list (or a hand edit) still
// cannot reach a public page or a poster that imports from here.

import { excludeHeldListings } from './held-listings'
import { listings as syncedListings, listingsSyncedAt, type Listing } from './listings'
import { soldListings as syncedSold } from './sold-listings'

export type { Listing }
export { listingsSyncedAt }

export const listings: Listing[] = excludeHeldListings(syncedListings)
export const soldListings: Listing[] = excludeHeldListings(syncedSold)
