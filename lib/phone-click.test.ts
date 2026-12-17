import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { PHONE_CONVERSION_SEND_TO } from './ads.ts'
import { onDocumentPhoneClick } from './phone-click.ts'

const dom = new JSDOM(
  `<!DOCTYPE html><html><body>
    <header>
      <a id="nav" href="tel:6155512727" data-cta="navbar-call"><span id="nav-label">Call</span></a>
      <a id="header-plain" href="tel:6155512727">Header</a>
    </header>
    <main>
      <a id="plain" href="tel:6155512727">615-551-2727</a>
      <a id="web" href="https://www.joshuafink.com/contact">site</a>
      <a id="sms" href="sms:6155512727">text</a>
      <a id="mail" href="mailto:joshua@joshuafink.com">mail</a>
      <button id="btn">Ask</button>
    </main>
    <footer>
      <a id="foot" href="tel:6155512727">phone</a>
    </footer>
  </body></html>`,
  { url: 'https://www.joshuafink.com/cash-offer/nashville-tn' },
)

type GtagCall = unknown[]

function installGtag(): { calls: GtagCall[]; restore: () => void } {
  const calls: GtagCall[] = []
  const previous = globalThis.window
  const win = dom.window as unknown as Window & typeof globalThis
  globalThis.window = win
  ;(win as unknown as { gtag: (...args: unknown[]) => void }).gtag = (...args) => {
    calls.push(args)
  }
  return {
    calls,
    restore() {
      delete (win as unknown as { gtag?: unknown }).gtag
      globalThis.window = previous
    },
  }
}

function el(id: string): EventTarget {
  const node = dom.window.document.getElementById(id)
  assert.ok(node, id)
  return node
}

test('a tel: click fires the Ads conversion and a GA4 phone_click, and other clicks do not', () => {
  const gtag = installGtag()
  try {
    let prevented = false
    onDocumentPhoneClick({
      target: dom.window.document.querySelector('#nav-label'),
      preventDefault() {
        prevented = true
      },
    } as { target: EventTarget | null })
    assert.equal(prevented, false)
    assert.deepEqual(gtag.calls, [
      ['event', 'conversion', { send_to: PHONE_CONVERSION_SEND_TO }],
      [
        'event',
        'phone_click',
        {
          link_url: 'tel:6155512727',
          page_path: '/cash-offer/nashville-tn',
          placement: 'navbar-call',
        },
      ],
    ])
    assert.equal(PHONE_CONVERSION_SEND_TO, 'AW-18554343709/N6Q6CIKhzs4dEJ2is49F')

    const text = dom.window.document.querySelector('#nav-label')?.firstChild
    assert.ok(text)
    gtag.calls.length = 0
    onDocumentPhoneClick({ target: text })
    assert.equal((gtag.calls[1]?.[2] as { placement?: string }).placement, 'navbar-call')

    gtag.calls.length = 0
    for (const id of ['web', 'sms', 'mail', 'btn']) {
      onDocumentPhoneClick({ target: el(id) })
    }
    onDocumentPhoneClick({ target: dom.window.document.body })
    onDocumentPhoneClick({ target: null })
    assert.deepEqual(gtag.calls, [])

    onDocumentPhoneClick({ target: el('plain') })
    onDocumentPhoneClick({ target: el('header-plain') })
    onDocumentPhoneClick({ target: el('foot') })
    const phoneClicks = gtag.calls.filter((call) => call[1] === 'phone_click')
    const conversions = gtag.calls.filter((call) => call[1] === 'conversion')
    assert.equal(phoneClicks.length, 3)
    assert.equal(conversions.length, 3)
    assert.deepEqual(
      phoneClicks.map((call) => (call[2] as { placement: string }).placement),
      ['inline', 'header', 'footer'],
    )
    for (const call of gtag.calls) {
      if (call[1] === 'phone_click') {
        const payload = call[2] as { link_url: string; page_path: string }
        assert.equal(payload.link_url, 'tel:6155512727')
        assert.equal(payload.page_path, '/cash-offer/nashville-tn')
      }
    }
  } finally {
    gtag.restore()
  }
})

test('a tel: click does nothing when gtag is missing', () => {
  const previous = globalThis.window
  globalThis.window = dom.window as unknown as Window & typeof globalThis
  delete (dom.window as unknown as { gtag?: unknown }).gtag
  try {
    assert.doesNotThrow(() => onDocumentPhoneClick({ target: el('nav') }))
    assert.equal(typeof (dom.window as unknown as { gtag?: unknown }).gtag, 'undefined')
  } finally {
    globalThis.window = previous
  }
})

test('the root layout mounts one delegated tel: listener', () => {
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8')
  const tracker = readFileSync(new URL('../components/PhoneClickTracker.tsx', import.meta.url), 'utf8')
  assert.match(layout, /<PhoneClickTracker \/>/)
  assert.equal(layout.split('<PhoneClickTracker />').length, 2)
  assert.match(tracker, /document\.addEventListener\('click', onClick\)/)
  assert.match(tracker, /onDocumentPhoneClick\(event\)/)
  assert.equal(tracker.includes('.preventDefault('), false)
  assert.equal(tracker.includes('stopPropagation'), false)
})
