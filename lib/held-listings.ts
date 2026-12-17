import {
  addressIsHeld as addressIsHeldRaw,
  excludeHeldListings as excludeHeldListingsRaw,
  loadHeldNeedles as loadHeldNeedlesRaw,
  parseHeldNeedles as parseHeldNeedlesRaw,
} from './held-listings.mjs'

export function parseHeldNeedles(text: string): string[] {
  return parseHeldNeedlesRaw(text)
}

export function loadHeldNeedles(): string[] {
  return loadHeldNeedlesRaw()
}

export function addressIsHeld(
  address: string | null | undefined,
  needles?: readonly string[],
): boolean {
  return addressIsHeldRaw(address, needles)
}

export function excludeHeldListings<T extends { address?: string | null }>(
  listings: readonly T[],
  needles?: readonly string[],
): T[] {
  return excludeHeldListingsRaw(listings, needles) as T[]
}
