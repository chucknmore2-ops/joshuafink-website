import { env } from "./env.ts";
import { holdListUrl, omitHeldListings, parseHeldNeedles } from "./held-listings.ts";
import { log } from "./log.ts";
import { parseListings, type Listing } from "./listings-parse.ts";

export type { Listing };
export { parseListings };

// raw.githubusercontent.com rate-limits by egress IP, which on Railway is
// shared — so a cron run can eat a `429 Too Many Requests` through no fault of
// its own (this killed the Mon 2026-08-17 9am post). Retry a few times, then
// fall back to the GitHub Contents API, which has a separate limit bucket.
const ATTEMPTS = 3;
const RETRY_DELAY_MS = 5_000;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function reasonOf(err: unknown): string {
  return (err instanceof Error ? err.message : String(err)).slice(0, 240);
}

/** `raw.githubusercontent.com/OWNER/REPO/REF/PATH` → Contents API URL. */
function apiFallbackUrl(rawUrl: string): string | null {
  const m = rawUrl.match(
    /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\/(.+)$/
  );
  if (!m) return null;
  const [, owner, repo, ref, path] = m;
  return `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${ref}`;
}

async function fetchText(url: string, accept?: string): Promise<string> {
  const headers: Record<string, string> = {
    "User-Agent": "joshuafink-autoposter/0.1",
  };
  if (accept) headers.Accept = accept;
  const res = await fetch(url, { headers, cache: "no-store" });
  if (!res.ok) {
    throw new Error(
      `Failed to fetch listings (${res.status} ${res.statusText}) from ${url}`
    );
  }
  return res.text();
}

async function fetchListingsSource(url = env.listingsUrl): Promise<string> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt++) {
    try {
      return await fetchText(url);
    } catch (err) {
      lastErr = err;
      if (attempt < ATTEMPTS) {
        log.warn(
          `Listings fetch attempt ${attempt}/${ATTEMPTS} failed (${reasonOf(err)}) — retrying in ${RETRY_DELAY_MS / 1000}s`
        );
        await sleep(RETRY_DELAY_MS);
      }
    }
  }

  const fallback = apiFallbackUrl(url);
  if (!fallback) throw lastErr;
  log.warn(
    `Raw fetch exhausted (${reasonOf(lastErr)}) — falling back to the GitHub API`
  );
  return fetchText(fallback, "application/vnd.github.raw");
}

export async function loadListings(): Promise<Listing[]> {
  const source = await fetchListingsSource();
  const holdUrl = holdListUrl(env.listingsUrl);
  let holdText: string;
  try {
    holdText = await fetchListingsSource(holdUrl);
  } catch (err) {
    throw new Error(
      `Hold list unavailable (${holdUrl}): ${reasonOf(err)}. Refusing to post listings.`,
    );
  }
  const all = parseListings(source);
  const visible = omitHeldListings(all, parseHeldNeedles(holdText));
  const held = all.length - visible.length;
  if (held > 0) log.info(`Skipped ${held} held listing(s)`);
  return visible;
}
