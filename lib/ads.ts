// Google Ads conversion tracking.
//
// The base tag for AW-18554343709 is always configured, on the same gtag.js
// loader as GA4. Phone-click conversions use that account's label directly.
// Lead-form conversions stay gated on NEXT_PUBLIC_GOOGLE_ADS_ID and
// NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL. Payloads are send_to / value / currency
// only — never a name, email, phone, or address.
//
// There is no consent banner on the site. GA4 and this Ads config fire the
// same way the existing gtag snippet already does.

const GA_ID = /^G-[A-Z0-9]{4,20}$/
const ADS_ID = /^AW-\d{4,20}$/

/** Google Ads account. Loaded sitewide via gtag('config', …). */
export const GOOGLE_ADS_ID = 'AW-18554343709'

/** Click-to-call conversion label for AW-18554343709. */
export const PHONE_CONVERSION_LABEL = 'N6Q6CIKhzs4dEJ2is49F'

/** send_to for a phone-click conversion. */
export const PHONE_CONVERSION_SEND_TO = `${GOOGLE_ADS_ID}/${PHONE_CONVERSION_LABEL}`
// Google Ads conversion labels are a short token (letters, digits, _ and -).
const CONVERSION_LABEL = /^[A-Za-z0-9_-]{1,80}$/

type Gtag = (...args: unknown[]) => void

export type GtagBootstrap = {
  src: string
  inline: string
}

function clean(value: string | null | undefined): string {
  return (value || '').trim()
}

export function googleAnalyticsId(value: string | null | undefined): string | null {
  const id = clean(value)
  return GA_ID.test(id) ? id : null
}

export function googleAdsId(value: string | null | undefined): string | null {
  const id = clean(value)
  return ADS_ID.test(id) ? id : null
}

function conversionLabel(label: string | null | undefined): string | null {
  const cleanLabel = clean(label)
  return CONVERSION_LABEL.test(cleanLabel) ? cleanLabel : null
}

function readGtag(): Gtag | null {
  if (typeof globalThis.window === 'undefined' || !globalThis.window) return null
  const gtag = (globalThis.window as Window & { gtag?: Gtag }).gtag
  return typeof gtag === 'function' ? gtag : null
}

/**
 * One gtag.js loader. GA4 keeps the loader URL it already had. The known
 * Ads account is always configured beside it (`gtag('config','AW-18554343709')`).
 * A different valid NEXT_PUBLIC_GOOGLE_ADS_ID is configured as well; the same
 * id is not configured twice. Malformed values are dropped before they can
 * reach dangerouslySetInnerHTML.
 */
export function gtagBootstrap(
  gaId: string | null | undefined,
  adsId: string | null | undefined,
): GtagBootstrap {
  const ga = googleAnalyticsId(gaId)
  const extra = googleAdsId(adsId)
  const adsIds = extra && extra !== GOOGLE_ADS_ID ? [GOOGLE_ADS_ID, extra] : [GOOGLE_ADS_ID]
  const loaderId = ga ?? adsIds[0]
  const configs = [
    ga ? `gtag('config','${ga}');` : '',
    ...adsIds.map((id) => `gtag('config','${id}');`),
  ].join('')
  return {
    src: `https://www.googletagmanager.com/gtag/js?id=${loaderId}`,
    inline: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${configs}`,
  }
}

/** Fire the phone-click Ads conversion. No-op when gtag is missing. */
export function trackPhoneClickConversion(): void {
  const gtag = readGtag()
  if (!gtag) return
  gtag('event', 'conversion', { send_to: PHONE_CONVERSION_SEND_TO })
}

/**
 * `gtag('event', 'conversion', { send_to: 'AW-…/label', value: 1, currency: 'USD' })`.
 * No-op when the Ads id, the label, or gtag is missing.
 */
export function trackAdsConversion(label: string | null | undefined): void {
  const id = googleAdsId(process.env.NEXT_PUBLIC_GOOGLE_ADS_ID)
  const sendLabel = conversionLabel(label)
  if (!id || !sendLabel) return
  const gtag = readGtag()
  if (!gtag) return
  gtag('event', 'conversion', {
    send_to: `${id}/${sendLabel}`,
    value: 1,
    currency: 'USD',
  })
}
