/**
 * Published site number: 615-551-2727.
 * Cash-offer pages (/cash-offer and /cash-offer/[city]) read CASH_OFFER_PHONE.
 * It defaults to this number. Point CASH_OFFER_PHONE at the cash-offer Quo
 * line when that line exists. Leave the rest of the site on SITE_PHONE.
 */

export const SITE_PHONE_DISPLAY = '615-551-2727'

export type PhoneNumber = {
  /** Visible text, e.g. 615-551-2727 */
  display: string
  /** Digits for a tel: link, e.g. 6155512727 */
  dial: string
  /** tel:6155512727 */
  href: string
  /** schema.org telephone, e.g. +1-615-551-2727 */
  schema: string
}

export function phoneNumber(display: string): PhoneNumber {
  const dial = display.replace(/\D/g, '')
  return {
    display,
    dial,
    href: `tel:${dial}`,
    schema: `+1-${display}`,
  }
}

export const SITE_PHONE: PhoneNumber = phoneNumber(SITE_PHONE_DISPLAY)

/**
 * Number used by /cash-offer/* pages (links, visible text, schema, and the
 * prose those pages render). Defaults to the site phone, so nothing on the
 * page changes until this is set to the cash-offer line.
 */
export const CASH_OFFER_PHONE: PhoneNumber = SITE_PHONE

/**
 * Swap the published site number inside cash-offer prose.
 * When `display` is still the site number, the value is returned unchanged.
 */
export function rewriteCashOfferProse<T>(value: T, display: string = CASH_OFFER_PHONE.display): T {
  if (display === SITE_PHONE_DISPLAY) return value
  return mapStrings(value, (text) => text.replaceAll(SITE_PHONE_DISPLAY, display))
}

function mapStrings<T>(value: T, map: (text: string) => string): T {
  if (typeof value === 'string') return map(value) as T
  if (Array.isArray(value)) return value.map((item) => mapStrings(item, map)) as T
  if (value && typeof value === 'object') {
    const copy: Record<string, unknown> = {}
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
      copy[key] = mapStrings(child, map)
    }
    return copy as T
  }
  return value
}
