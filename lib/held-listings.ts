import {
  HOLD_ALL as HOLD_ALL_RAW,
  addressIsHeld as addressIsHeldRaw,
  excludeHeldListings as excludeHeldListingsRaw,
  heldListingsCandidates as heldListingsCandidatesRaw,
  loadHeldNeedles as loadHeldNeedlesRaw,
  needlesFromHoldText as needlesFromHoldTextRaw,
  parseHeldNeedles as parseHeldNeedlesRaw,
  readHeldListingsText as readHeldListingsTextRaw,
} from './held-listings.mjs'

export type HoldAll = { readonly holdAll: true }
export type HoldNeedles = readonly string[] | HoldAll

export const HOLD_ALL: HoldAll = HOLD_ALL_RAW

export function parseHeldNeedles(text: string): string[] {
  return parseHeldNeedlesRaw(text)
}

export function needlesFromHoldText(text: string | null): HoldNeedles {
  return needlesFromHoldTextRaw(text)
}

export function heldListingsCandidates(): string[] {
  return heldListingsCandidatesRaw()
}

export function readHeldListingsText(candidates?: readonly string[]): string | null {
  return readHeldListingsTextRaw(candidates ? [...candidates] : undefined)
}

export function loadHeldNeedles(): HoldNeedles {
  return loadHeldNeedlesRaw()
}

export function addressIsHeld(
  address: string | null | undefined,
  needles?: HoldNeedles,
): boolean {
  return addressIsHeldRaw(address, needles)
}

export function excludeHeldListings<T extends { address?: string | null }>(
  listings: readonly T[],
  needles?: HoldNeedles,
): T[] {
  return excludeHeldListingsRaw(listings, needles) as T[]
}
