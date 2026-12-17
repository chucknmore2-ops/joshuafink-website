// Same hold-list rules as lib/held-listings.mjs. The Railway service fetches
// config/held-listings.txt from GitHub because its root directory is
// services/autoposter and the config file is not in that folder.
//
// Delete a line from config/held-listings.txt and merge to main to release
// that home. The next listing-spotlight run will see it.

export function holdListUrl(listingsUrl: string): string {
  const marker = "lib/listings.ts";
  const index = listingsUrl.lastIndexOf(marker);
  if (index === -1 || index + marker.length !== listingsUrl.length) {
    throw new Error(
      `Refusing to post listings: cannot derive the hold list from ${listingsUrl}`,
    );
  }
  return `${listingsUrl.slice(0, index)}config/held-listings.txt`;
}

export function normalizeHeldText(value: string | null | undefined): string {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[-_/]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function parseHeldNeedles(text: string): string[] {
  const needles: string[] = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const needle = line.replace(/\s+#.*$/, "").trim();
    if (needle.length < 5 || !/\d/.test(needle)) continue;
    needles.push(needle);
  }
  return needles;
}

export function addressIsHeld(
  address: string | null | undefined,
  needles: readonly string[],
): boolean {
  const hay = normalizeHeldText(address);
  if (!hay) return false;
  return needles.some((needle) => hay.includes(normalizeHeldText(needle)));
}

export function omitHeldListings<T extends { address?: string | null }>(
  listings: readonly T[],
  needles: readonly string[],
): T[] {
  return listings.filter((listing) => !addressIsHeld(listing.address, needles));
}
