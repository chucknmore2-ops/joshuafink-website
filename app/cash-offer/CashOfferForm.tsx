'use client'

import { useState, useEffect, useRef, FormEvent } from 'react'
import { captureAttribution, getAttribution } from '@/lib/attribution'
import LeadFormGuards from '@/components/LeadFormGuards'
import { ensureTurnstileToken } from '@/components/TurnstileWidget'
import { trackAcceptedLead, trackLeadFormError } from '@/lib/lead-form'
import { SUBMIT_NONCE_FIELD, leadReceiptMatches, newSubmitNonce } from '@/lib/lead-receipt'
import TrackedTelLink from '@/components/TrackedTelLink'
import { CASH_OFFER_PHONE } from '@/lib/phone'

type FormState = 'idle' | 'submitting' | 'success' | 'error'

type CashOfferFormProps = {
  /** Lead attribution source — e.g. "cash-offer" (default) or "cash-offer-franklin-tn". */
  source?: string
  /** When set, tags the lead with the city and personalizes the form heading. */
  cityName?: string
}

export default function CashOfferForm({ source = 'cash-offer', cityName }: CashOfferFormProps = {}) {
  const [state, setState] = useState<FormState>('idle')
  const [errorMsg, setErrorMsg] = useState('')
  const alertRef = useRef<HTMLDivElement>(null)

  // On a phone the error banner and the success panel can both sit off-screen
  // from wherever the submit button was. Pull the outcome to the visitor rather
  // than hoping they scroll back to find it.
  useEffect(() => {
    if (state !== 'error' && state !== 'success') return
    const el = alertRef.current
    if (!el) return
    el.focus({ preventScroll: true })
    el.scrollIntoView({ block: 'center' })
  }, [state])

  // 90-day first-touch (and last-touch) attribution, including this page's
  // URL. AttributionCapture in the root layout records the landing page
  // before the visitor reaches this form; this call covers a form that is
  // itself the landing page.
  useEffect(() => {
    captureAttribution()
  }, [])

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data: Record<string, FormDataEntryValue | string> = {
      ...Object.fromEntries(new FormData(form).entries()),
      ...getAttribution(),
    }

    setState('submitting')
    setErrorMsg('')

    try {
      const nonce = newSubmitNonce()
      data[SUBMIT_NONCE_FIELD] = nonce
      const token = await ensureTurnstileToken(form)
      if (token) data['cf-turnstile-response'] = token
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = (await res.json().catch(() => ({}))) as { error?: string }

      if (res.ok) {
        setState('success')
        form.reset()
        // The success screen is the same for a quarantined submit. GA4 and
        // Ads fire only when the server receipt says this lead was accepted.
        // Never send the seller's street address — GA4 event_label is not a
        // PII-safe field.
        if (await leadReceiptMatches(nonce, json)) {
          trackAcceptedLead('cash_offer', 'cash_offer')
        }
      } else {
        setErrorMsg(json.error || 'Something went wrong. Please try again.')
        setState('error')
        trackLeadFormError('cash_offer', `http_${res.status}`)
      }
    } catch {
      setErrorMsg('Network error — please try again.')
      setState('error')
      trackLeadFormError('cash_offer', 'network')
    }
  }

  if (state === 'success') {
    return (
      <div
        ref={alertRef}
        tabIndex={-1}
        role="alert"
        aria-live="assertive"
        className="bg-white text-black p-8 rounded-2xl text-center focus:outline-none"
      >
        <div className="text-4xl mb-4">✅</div>
        <h2 className="text-2xl font-black text-black mb-3">We Got It!</h2>
        <p className="text-neutral-500 text-sm leading-relaxed mb-6">
          Joshua will call you within 24 hours with your cash offer. For faster response, call him directly at{' '}
          <TrackedTelLink href={CASH_OFFER_PHONE.href} className="text-black font-semibold underline" data-cta="cash-offer-form-success-call">
            {CASH_OFFER_PHONE.display}
          </TrackedTelLink>
          .
        </p>
        <button
          onClick={() => setState('idle')}
          className="inline-flex items-center justify-center border border-neutral-300 text-black text-sm font-semibold px-6 py-2 rounded-full tracking-wide transition-all duration-200 hover:border-black"
        >
          Submit Another
        </button>
      </div>
    )
  }

  return (
    <div id="cash-offer-form" className="scroll-mt-28 bg-white text-black p-5 sm:p-8 rounded-2xl">
      <p className="text-xs font-semibold tracking-widest text-neutral-400 uppercase mb-2">
        {cityName ? `Get Your ${cityName} Cash Offer` : 'Get Your Cash Offer'}
      </p>
      <h2 className="text-2xl font-black text-black mb-6">
        Free. No Obligation. 24 Hours.
      </h2>

      <form method="POST" action="/api/contact" onSubmit={handleSubmit} className="space-y-4">
        <input type="hidden" name="lead_type" value="sell" />
        <input type="hidden" name="subject" value="sell" />
        <input type="hidden" name="source" value={source} />
        {cityName && <input type="hidden" name="suburb" value={cityName} />}
        <LeadFormGuards />

        <div>
          <input
            type="text" name="name" required placeholder="Your Name *" autoComplete="name"
            className="w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black transition-colors duration-150"
          />
        </div>
        <div>
          <input
            type="tel" name="phone" required placeholder="Your Phone Number *" autoComplete="tel"
            pattern="[\d\s\-\(\)\+]{7,}"
            title="Please enter a valid phone number"
            className="w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black transition-colors duration-150"
          />
        </div>
        <div>
          <input
            type="email" name="email" placeholder="Email (optional)" autoComplete="email"
            className="w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black transition-colors duration-150"
          />
        </div>
        <div>
          <input
            type="text" name="property_address" required placeholder="Property Address *" autoComplete="street-address"
            className="w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm text-black placeholder-neutral-400 focus:outline-none focus:border-black transition-colors duration-150"
          />
        </div>
        <div>
          <select
            name="situation"
            className="w-full border border-neutral-200 rounded-xl px-4 py-3 text-sm text-black bg-white focus:outline-none focus:border-black transition-colors duration-150 appearance-none"
          >
            <option value="">My Situation (optional)</option>
            <option value="behind_payments">Behind on Payments</option>
            <option value="foreclosure">Facing Foreclosure</option>
            <option value="inherited">Inherited Property</option>
            <option value="divorce">Going Through Divorce</option>
            <option value="move_fast">Need to Move Fast</option>
            <option value="repairs">Major Repairs Needed</option>
            <option value="downsizing">Downsizing</option>
            <option value="landlord">Done Being a Landlord</option>
            <option value="other">Other</option>
          </select>
        </div>

        {state === 'error' && (
          <div
            ref={alertRef}
            tabIndex={-1}
            role="alert"
            aria-live="assertive"
            className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 focus:outline-none"
          >
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={state === 'submitting'}
          className="w-full bg-black text-white text-base font-black py-4 rounded-full tracking-wide transition-all duration-200 hover:bg-neutral-800 hover:shadow-lg active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {state === 'submitting' ? 'Sending…' : 'Get My Cash Offer →'}
        </button>
        <p className="text-xs text-neutral-400 text-center">
          No spam. No obligation. Joshua calls you personally.
        </p>
      </form>
    </div>
  )
}
