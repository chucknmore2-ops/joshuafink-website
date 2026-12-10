# Middle Tennessee Content & Keyword Strategy — joshuafink.com

**Prepared:** July 2026 · **Scope:** Keyword/topic deep-dive + 12-week weekly blog calendar + recurring cadence + guardrails.

**Honesty note on data:** No paid keyword-volume tools (Ahrefs/Semrush/GSC) were used. Volume/difficulty below are **qualitative estimates** from intent, competitor SERP behavior, and what Middle TN buyers/sellers are demonstrably asking in 2026 (web-validated; sources at the end). Treat "priority" as *strategic value*, not measured volume. Any market statistic in a published post must be sourced, dated, and human-verified (see Guardrails).

Feeds the weekly content agent + the "improve one page" work in [`docs/growth-playbook-daily.md`](./growth-playbook-daily.md). Replaces the retired local Ollama pipeline (`content_engine/`, which ran on the decommissioned Mac mini).

---

## 0. What's already covered (don't duplicate)

- **Seller / distress (strong):** sell fast, cost-to-sell net sheet, sell as-is, sell inherited (×2), sell my home, sell rental, divorce sale, foreclosure (×2), we-buy-houses, cash-sale timeline, traditional-vs-cash, home-inspection guide.
- **Living/relocation (strong):** `living-in-*` guides for 10 suburbs; `moving-to-franklin` (×2) and `moving-to-brentwood`.
- **Buyer (thin):** first-time buyer (×2), Cool Springs vs downtown Franklin, Spring Hill homes, investment property, fix-and-flip, Williamson school zones.
- **Market-data (stale):** `nashville-real-estate-market-2025`, `williamson-county-real-estate-2025`, `williamson-county-real-estate-forecast-2026`, `may-2026-nashville-market-update`.

**The four biggest holes:** (1) **buyer money-decision content** (affordability, payments, incentives, down-payment help); (2) **fresh, recurring market data** (the 2025 pieces are aging out; no monthly cadence); (3) **explicit question-format / GEO posts** answer engines love; (4) **timely 2026 hooks** — property-tax reappraisal, builder rate buydowns, seller concessions in a balancing market.

---

## 1. Keyword / Topic Map by Intent

Money-page link targets (real slugs):
- **Suburbs** (`/buy/`, `/sell/`, `/market/`): franklin-tn, brentwood-tn, spring-hill-tn, nolensville-tn, thompsons-station-tn, nashville-tn, murfreesboro-tn, gallatin-tn, hendersonville-tn, columbia-tn, mount-juliet-tn, lebanon-tn, smyrna-tn, la-vergne-tn
- **Cash offer** (`/cash-offer/`): same 14 slugs
- **Neighborhoods** (`/neighborhoods/`): westhaven-franklin-tn, governors-club-brentwood-tn, 12-south-nashville-tn, etc. (51 total)
- **Homes near school** (`/homes-near/`): ravenwood-high-school-brentwood-tn, page-high-school-franklin-tn, nolensville-high-school-nolensville-tn, etc. (12 total)

### Cluster A — BUYER (biggest gap; highest lead value in a 2026 buyer-friendlier market)
| Target keyword / phrase | Intent | Competition | Gap |
|---|---|---|---|
| how much house can I afford in Middle TN / Franklin / Nashville | trans-info | med | **Open.** No payment-first affordability post. |
| new construction incentives / builder rate buydown Middle TN | trans | low–med | **Open.** Timely (Spring Hill/Nolensville/Mt. Juliet). |
| down payment assistance Tennessee / THDA Great Choice | trans | med | **Open.** Big first-time-buyer intent. |
| new construction vs. resale home Middle TN | info→trans | low | **Open.** |
| best Nashville suburbs for commuters / commute times | relo-buyer | low–med | **Open.** |
| rent vs. buy in Nashville 2026 / going into 2027 | info | med | **Shipped** 2026-09-22 (`rent-vs-buy-nashville-2027`). |
| how to write a competitive offer in a balanced market | info | low | **Open.** Buyers now have leverage. |
| closing costs for buyers in Tennessee | info | med | **Open** (seller net-sheet exists; no buyer-cost piece). |
| what credit score / income to buy a house in TN | info/GEO | med | **Open.** |

### Cluster B — SELLER (strong base; gaps are 2026-market-specific)
| Target keyword / phrase | Intent | Competition | Gap |
|---|---|---|---|
| best time to sell a house in Middle TN (season/timing) | info | med | **Open.** |
| how to price a home when it's not selling / balanced-market pricing | info | low–med | **Open.** Timely. |
| should sellers offer a rate buydown / concessions 2026 | info | low | **Open.** |
| home staging & pre-listing prep ROI Tennessee | info | med | **Open.** |
| capital gains / taxes when selling a home in TN | info/GEO | med | **Open** (net-sheet covers costs, not gains tax). |
| how to buy and sell a home at the same time (bridge/contingency) | info | low | **Scheduled** 2026-12-22 (`buy-and-sell-a-house-at-the-same-time-middle-tennessee`). |
| FSBO vs. agent in Tennessee | info | med | **Open.** |

### Cluster C — CASH / DISTRESS (well covered; a few clean gaps)
| Target keyword / phrase | Intent | Competition | Gap |
|---|---|---|---|
| cash offer vs. iBuyer vs. listing (Opendoor comparison) | trans | med | **Open.** |
| sell a house that needs major repairs / fire/water damage | trans | low | **Open.** |
| sell a house with tenants in Tennessee | trans | low | **Open** (rental post exists; not tenant-occupied specifics). |
| behind on payments but not in foreclosure yet (hardship options) | info→trans | low | **Open** — earlier-stage than foreclosure posts. |
| job relocation, need to sell fast | trans | low | **Open.** |

### Cluster D — RELOCATION / LIVING (strong "living-in" set; gaps are *why-move* and *from-where*)
| Target keyword / phrase | Intent | Competition | Gap |
|---|---|---|---|
| moving to Nashville/Middle TN from California / Illinois / Chicago | relo | med | **Open.** CA is #1 origin state. |
| Tennessee no state income tax — what movers actually save | info/GEO | med | **Open.** Major migration driver. |
| cost of living Nashville vs. [origin metro] | info | med | **Open.** |
| best Middle TN suburbs for families / remote workers / retirees | relo | med | **Open** (per-city guides exist; no cross-suburb matchmaker). |
| relocating for a job (Oracle, HCA, Nissan, Amazon, Ford BlueOval City) | relo | low | **Open.** |
| buying a home remotely / sight-unseen relocation | info | low | **Open.** |

### Cluster E — MARKET DATA (stale; needs recurring refresh + timely hooks)
| Target keyword / phrase | Intent | Competition | Gap |
|---|---|---|---|
| Middle TN / Nashville market update [month] 2026 | info/GEO | med | **Stale.** Newest is may-2026; needs monthly cadence. |
| is it a buyer's or seller's market in Middle TN right now | info/GEO | med | **Open.** |
| Williamson County 2026 property tax reappraisal explained | info/GEO | low | **Open + timely** (reappraisal year). |
| Franklin / Brentwood / Spring Hill market update (suburb-level) | info | low–med | **Open.** Feeds `/market/[suburb]`. |
| Nashville home prices forecast 2027 (year-end look-ahead) | info/GEO | med | **Open** (refresh late in window). |

### Cluster F — GEO-QUESTION (who/what/how/is-X-a-good — the format ChatGPT/Perplexity cite)
Phrase as the literal question a person types into an AI engine; answer in the first 2–3 sentences (extractable), then expand.
| Question-format target | Feeds | Gap |
|---|---|---|
| "Is now a good time to buy a house in Nashville / Middle TN?" (2026) | Buyer | Open |
| "Is Franklin TN a good place to live?" (+ Spring Hill, Nolensville) | Living | Open (guides exist, not Q&A) |
| "How much do you need to make to afford a house in Franklin TN?" | Buyer | Open |
| "Does Tennessee have a state income tax?" / "Do you pay property tax in TN?" | Relo/Market | Open |
| "What are the best suburbs of Nashville for families?" | Living | Open |
| "How much are closing costs in Tennessee?" | Buyer/Seller | Open |
| "Is Nashville real estate a good investment in 2026?" | Buyer/Invest | Open |
| "What credit score do you need to buy a house in Tennessee?" | Buyer | Open |
| "What's the average home price in Williamson County right now?" | Market | Open (dated + sourced) |

> **GEO tactic:** For each themed post, add an FAQ block (3–5 real questions using the phrasings above) with `FAQPage` schema. Highest-leverage change for AI-answer citation; lets one post rank for its head keyword and a fan of long-tail questions.

---

## 2. Twelve-Week Content Calendar (one post / week)

Window: mid-July → early October 2026. Sequenced to hit the biggest gaps first.

**Status legend:** ✅ live in `lib/blog.ts` · ⏳ blocked on human data. Slugs are the published ones — check them before writing anything new, and update this column when a post ships. `scripts/morning_healthcheck.py` now pages if the newest post date in `lib/blog.ts` goes stale, so a silently-stalled calendar surfaces the same morning rather than weeks later.

| Wk | Status | Working title | Primary keyword | Intent | Internal links | Angle |
|---|---|---|---|---|---|---|
| 1 | ⏳ | **Middle Tennessee Real Estate Market: July 2026 Update** | middle tennessee market update july 2026 | Market/GEO | /market/franklin-tn, /market/nashville-tn, /market/murfreesboro-tn | Relaunch monthly series with *dated, sourced* stats. **[HUMAN DATA INPUT]** — see §3; `lib/market-snapshot.ts` is still empty, so this post has never rendered and the monthly social job skips every month. |
| 2 | ✅ | **How Much House Can You Actually Afford in Middle Tennessee in 2026?** | how much house can i afford middle tennessee | Buyer | /buy/nashville-tn, /buy/spring-hill-tn, /buy/murfreesboro-tn | Work back from a payment at mid-6% rates; honest price points by county. |
| 3 | ✅ | **Is Now a Good Time to Buy a House in Middle Tennessee? (2026)** | is now a good time to buy a house nashville 2026 | Buyer/GEO | /buy/franklin-tn, /buy/nashville-tn, /market/franklin-tn | Q&A: more inventory + leverage vs. higher rates. |
| 4 | ✅ | **New-Construction Incentives in Middle TN: How Builder Rate Buydowns Really Work** | new construction builder incentives middle tennessee | Buyer | /buy/spring-hill-tn, /buy/nolensville-tn, /buy/mount-juliet-tn | 2-1 buydowns, closing credits, design dollars — and the resale tradeoff. |
| 5 | ✅ | **Down Payment Assistance in Tennessee: THDA Great Choice for First-Time Buyers** | down payment assistance tennessee thda | Buyer | /buy/murfreesboro-tn, /buy/la-vergne-tn, /buy/smyrna-tn, /buy/columbia-tn | Who qualifies, how Great Choice Plus works. **[VERIFY FIGURES]** |
| 6 | ✅ | **Moving to Middle Tennessee from California or Illinois: Taxes, Cost of Living, Where People Land** | moving to nashville from california | Relo/GEO | /buy/franklin-tn, /buy/brentwood-tn, /buy/nolensville-tn | Real origins + no-income-tax math + suburb matchmaking. |
| 7 | ✅ | **The Best Middle Tennessee Suburbs for Commuting to Nashville (2026)** | best nashville suburbs for commuters | Buyer/Relo | /buy/mount-juliet-tn, /buy/hendersonville-tn, /buy/gallatin-tn, /buy/spring-hill-tn | Honest peak drive times vs. per-mile savings. Written corridor-by-corridor with no invented drive times — mileage is a poor predictor here. |
| 8 | ✅ | **Selling a House in Middle Tennessee This Fall: Pricing When Homes Sit Longer** | best time to sell house tennessee fall | Seller | /sell/franklin-tn, /sell/brentwood-tn, /market/franklin-tn | Seasonality + price to today's comps, not last spring's. |
| 9 | ✅ | **Should You Offer a Rate Buydown or Concessions to Sell in 2026?** | seller concessions rate buydown nashville | Seller | /sell/spring-hill-tn, /sell/nolensville-tn, /sell/murfreesboro-tn | Compete with builder incentives; buydown cost vs. price cut. |
| 10 | ✅ | **Williamson County Property-Tax Reappraisal, Explained** | williamson county property tax reappraisal | Market/GEO | /market/franklin-tn, /market/brentwood-tn, /sell/franklin-tn | Certified-tax-rate mechanism + what it changes at closing. Published **without a year in the title or slug** — the reappraisal year and rates are `[VERIFY]` against the Assessor, and a wrong year in the title is a factual error we can't source. |
| 11 | ✅ | **How to Buy Into a Specific Williamson County School Zone Without Overpaying** | homes in ravenwood / nolensville school zone | Buyer/Family/GEO | /homes-near/ravenwood-high-school-brentwood-tn, /homes-near/nolensville-high-school-nolensville-tn, /buy/brentwood-tn | Verify the zone, understand the premium, time it. |
| 12 | ✅ | **Cash Offer vs. iBuyer vs. Listing: Which Is Right for Your Middle TN Home?** | cash offer vs ibuyer vs realtor nashville | Cash/Seller | /cash-offer/nashville-tn, /cash-offer/murfreesboro-tn, /sell/nashville-tn | Honest 3-way net-proceeds comparison; TREC principal-buyer disclosure. |

**Balance:** ~6 buyer, 2 seller, 1 cash, 1 relocation, 2 market — deliberately buyer-weighted to close the site's biggest gap. Adjust the mix anytime.

**What actually happened:** weeks 2–5 shipped on schedule (July 10 → July 27). Then the calendar stalled for two weeks because nothing in the repo enforced it — the doc was the only place the schedule existed. Weeks 6–12 were written and shipped together on 2026-08-12 as a catch-up batch, dated across the gap window (Aug 3 → Aug 12) rather than future-dated, since the blog index renders every post immediately and future `datePublished` values are an SEO liability. Week 1 is still the only unshipped slot and it is blocked on Joshua, not on writing.

---

## 2b. Q4 / Winter Calendar — Weeks 13–24 (October 2026 → early January 2027)

Refreshed keyword set for the next window. Same one-post-per-week cadence, same guardrails. Seasonal hooks are deliberate: Q4 buyer intent shifts from "should I buy" to "can I still close this year," and January is the single biggest month for seller research.

| Wk | Target date | Working title | Primary keyword | Intent | Internal links |
|---|---|---|---|---|---|
| 13 | ✅ shipped 2026-08-26 (pulled forward from early Oct — next writeable slot when the weekly cadence check paged; Wk 1 still blocked on human data). Slug: `buying-a-house-before-the-end-of-the-year-middle-tennessee` | **Buying a House in Middle Tennessee Before the End of the Year: What It Takes to Close by December 31** | close on a house before end of year | Buyer | /buy/franklin-tn, /buy/murfreesboro-tn, /buy/mount-juliet-tn |
| 14 | ✅ shipped 2026-09-07 (pulled forward from mid Oct — next writeable slot; Wk 1 still blocked on human data). Slug: `closing-costs-for-buyers-tennessee-2026` | **Closing Costs for Buyers in Tennessee: What You Actually Pay at the Table** | closing costs for buyers in tennessee | Buyer/GEO | /buy/nashville-tn, /buy/smyrna-tn, /buy/murfreesboro-tn, blog: net sheet, afford, THDA |
| 15 | ✅ shipped 2026-09-22 (pulled forward from late Oct — next writeable slot; Wk 1 still blocked on human data). Slug: `rent-vs-buy-nashville-2027` | **Rent vs. Buy in Nashville Going Into 2027** | rent vs buy nashville | Buyer/GEO | /buy/nashville-tn, /market/nashville-tn, blog: closing costs, afford, is-now |
| 16 | ✅ shipped 2026-11-19 (early-November slot, dated the day it was written). Slug: `selling-a-house-over-the-holidays-middle-tennessee` | **Selling a House Over the Holidays in Middle Tennessee: Fewer Lookers, Better Buyers** | selling a house during the holidays | Seller | /sell/brentwood-tn, /sell/franklin-tn, blog: fall pricing |
| 17 | mid Nov | **What Credit Score Do You Need to Buy a House in Tennessee?** | what credit score to buy a house in tennessee | Buyer/GEO | /buy/la-vergne-tn, /buy/columbia-tn, blog: THDA |
| 18 | ✅ scheduled 2026-12-15 (hidden until that America/Chicago day). Slug: `winter-home-maintenance-middle-tennessee` | **Winter Home Prep in Middle Tennessee: The Maintenance an Inspector Will Flag** | winter home maintenance tennessee | Seller/Owner | /sell/spring-hill-tn, /sell/nashville-tn, /sell/murfreesboro-tn, cash-offer on those cities, blog: inspection guide |
| 19 | early Dec | **Nashville Home Prices Forecast 2027: What to Watch, Honestly** | nashville home prices forecast 2027 | Market/GEO | /market/nashville-tn, /market/franklin-tn — **[VERIFY: cite named forecasts; no house predictions]** |
| 20 | ✅ scheduled 2026-12-22 (hidden until that America/Chicago day). Slug: `buy-and-sell-a-house-at-the-same-time-middle-tennessee` | **Buying and Selling at the Same Time in Middle Tennessee (Bridge, Contingency, or Cash Offer)** | buy and sell a house at the same time | Seller/Buyer | /cash-offer/franklin-tn, /cash-offer/nashville-tn, /sell/nashville-tn, /sell/franklin-tn, /sell/murfreesboro-tn |
| 21 | late Dec | **Is Middle Tennessee Real Estate a Good Investment in 2027?** | is nashville real estate a good investment | Invest/GEO | /buy/murfreesboro-tn, /buy/gallatin-tn |
| 22 | ✅ scheduled 2026-12-29 (hidden until that America/Chicago day). Slug: `prepare-house-to-sell-this-spring-middle-tennessee` | **Getting Your Middle Tennessee Home Ready to List This Spring: The 90-Day Plan** | prepare house to sell spring | Seller | /sell/franklin-tn, /sell/nolensville-tn, /sell/brentwood-tn |
| 23 | mid Jan | **Capital Gains Tax When You Sell a Home in Tennessee** | capital gains tax selling home tennessee | Seller/GEO | /sell/brentwood-tn — **[VERIFY: educational only; exclusion rules change]** |
| 24 | late Jan | **FSBO vs. Agent in Tennessee: An Honest Look at What Each Actually Costs** | fsbo vs realtor tennessee | Seller/GEO | /sell/nashville-tn, blog: net sheet |

**December 10, 2026 batch:** weeks 18, 20, and 22 were the next writable seller-intent slots. They are dated December 15, December 22, and December 29, 2026, and `isBlogPostLive()` keeps them off the index, sitemap, feeds, and the LinkedIn/Google Business "latest post" pickers until that America/Chicago day. Blog pages revalidate hourly, so a post can become reachable without a new commit once the date arrives. There is still no cron that writes the next post. Week 17 (credit score) and week 21 (is it a good investment) stayed open because this batch favored seller intent. Week 19 (2027 price forecast) stayed blocked: it needs named forecasts, and this batch does not invent them.

**New Q4/winter keyword targets** (add to the Cluster tables above as they're used):

- **Buyer, seasonal:** "close on a house before the end of the year", "how long does closing take in Tennessee", "buying a house in winter Nashville", "closing costs for buyers in Tennessee", "what credit score to buy a house in Tennessee".
- **Seller, seasonal:** "selling a house during the holidays", "best month to list a house in Tennessee", "prepare house to sell in spring", "should I wait until spring to sell".
- **Market/GEO, forward-looking:** "nashville home prices forecast 2027", "will home prices drop in Nashville", "is it a buyer's market in Nashville", "middle tennessee housing market predictions".
- **Money/tax (all `[VERIFY]`, educational-only framing):** "capital gains tax selling home tennessee", "property tax proration at closing tennessee", "homestead / tax relief programs tennessee".
- **Relocation, off-season:** "moving to Nashville in winter", "best time of year to relocate to Tennessee", "buying a home sight unseen Tennessee".

---

## 3. Recurring Cadence — Monthly Middle TN Market Update

**Why:** the 2025 market posts + may-2026 are the fastest-decaying assets. AI engines + Google reward recency on "market update" queries; a dated monthly post is the best recurring GEO magnet.

**Cadence:** one fresh Middle TN market update at the **start of each month** (Weeks 1, ~5, ~9 in this window can carry it — they're short/templated).

**Reusable template (fill brackets from a sourced report):**
- Median/avg sale price + **YoY %** — *cite Greater Nashville REALTORS® / RealTracs, with the month.*
- Active inventory + months of supply + **YoY %**.
- Days on market vs. prior year. % of list price received.
- One call-out each: Williamson, Davidson, Rutherford, Sumner/Wilson.
- "What this means if you're **buying** / **selling** this month" (2–3 sentences each).
- FAQ block: "Is it a buyer's or seller's market in Nashville right now?", "Are prices going up or down in Middle TN?", "What's the average home price in Williamson County?"
- Link `/market/[suburb]` + a buyer & seller CTA.

> ⚠️ **DATA IS HUMAN-INPUT, NOT AI-GENERATED.** Every statistic must come from a named, dated primary source (Greater Nashville REALTORS® / RealTracs, county assessor/trustee, THDA, Freddie Mac PMMS for rates). Draft prose with `[STAT — source, month]` placeholders; hold for Joshua/Chuck to drop in verified figures before publish. Same for property-tax rates (Wk 10) and THDA limits (Wk 5).

---

## 4. Content Guardrails

1. **No invented statistics, ever.** Any price/rate/tax/inventory figure must trace to a named, dated source, human-verified. When unsure, write qualitatively ("mid-6% range in mid-2026") and flag `[VERIFY]`.
2. **Cite sources inline** (link the primary source; date every data point).
3. **Match the house voice:** warm, plain-spoken, honest-about-tradeoffs, non-hype. Second person, calm, practical. No urgency-bait.
4. **Legal/tax/financial = educational only.** Reuse the existing disclosure pattern for foreclosure/taxes/capital-gains/probate and any post where Joshua may act as principal buyer (TREC #351484). Cash-offer/distress posts carry the principal-buyer disclosure + the "70–85% of after-repair value" honesty line.
5. **Genuinely useful, not thin.** Each post stands alone; CTA/links come after the value.
6. **Nothing Joshua hasn't approved:** no track-record claims, no client outcomes, no price/timeline guarantees. Route CTAs through existing `/api/contact` + city pages.
7. **GEO structure on every post:** lead with a 2–3 sentence extractable answer, question-shaped H2s, a 3–5 question `FAQPage` block, and ≥3 internal links to that week's money pages.

---

## Sources (validate/refresh before each post)
- Market & rates 2026: granthammond.com (Nashville 2026 outlook + monthly updates), coldwellbankersouthernrealty.com (2026 predictions), mihomes.com (Nashville buyer update).
- Property tax reappraisal: williamsoncounty-tn.gov (Property Tax Rates), franklintn.gov (Property Taxes), williamsonscene.com (rate decrease).
- New-construction incentives: movement.com, cjmcbuild.com, nestinginnashville.com.
- Down payment assistance: thda.org (DPA + Great Choice).
- Migration: buywithnik.com (states moving to Nashville 2026), foxmoving.com (2026 migration report).
- Selling seasonality: houzeo.com, listwithclever.com (best time to sell TN).
- Growth: wkrn.com (Sumner growth), tnsdc.utk.edu (2025 county growth).
