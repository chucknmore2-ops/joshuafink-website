import { trackPhoneClickConversion } from './ads'

type TelAnchor = {
  getAttribute(name: string): string | null
  closest(selector: string): TelAnchor | null
}

/**
 * Document click listener for tel: links.
 * Fires the Google Ads phone conversion and a GA4 `phone_click` event.
 * Does not call preventDefault or otherwise delay the dialer.
 * No-op when gtag has not been defined (the inline snippet defines it
 * before this listener is attached).
 */
export function onDocumentPhoneClick(event: { target: EventTarget | null }): void {
  const link = telAnchor(event.target)
  if (!link) return
  const href = link.getAttribute('href') || ''
  const pagePath = readPagePath()
  const placement = readPlacement(link)
  trackPhoneClickConversion()
  sendPhoneClick(href, pagePath, placement)
}

function readPagePath(): string {
  if (typeof globalThis.window === 'undefined' || !globalThis.window?.location) return ''
  return globalThis.window.location.pathname || ''
}

function sendPhoneClick(linkUrl: string, pagePath: string, placement: string): void {
  if (typeof globalThis.window === 'undefined' || !globalThis.window) return
  const gtag = (globalThis.window as Window & { gtag?: (...args: unknown[]) => void }).gtag
  if (typeof gtag !== 'function') return
  gtag('event', 'phone_click', {
    link_url: linkUrl,
    page_path: pagePath,
    placement,
  })
}

function telAnchor(target: EventTarget | null): TelAnchor | null {
  const start = elementFromTarget(target)
  if (!start) return null
  const link = start.closest('a[href^="tel:"]')
  if (!link || typeof link.getAttribute !== 'function') return null
  const href = link.getAttribute('href')
  if (!href || !href.startsWith('tel:')) return null
  return link
}

function elementFromTarget(target: EventTarget | null): TelAnchor | null {
  if (!target || typeof target !== 'object') return null
  const node = target as unknown as TelAnchor & { parentElement?: TelAnchor | null }
  if (typeof node.closest === 'function') return node
  const parent = node.parentElement
  if (parent && typeof parent.closest === 'function') return parent
  return null
}

function readPlacement(link: TelAnchor): string {
  const cta = link.getAttribute('data-cta')
  if (cta && cta.trim()) return cta.trim()
  if (link.closest('header')) return 'header'
  if (link.closest('footer')) return 'footer'
  return 'inline'
}
