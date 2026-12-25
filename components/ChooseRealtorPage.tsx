import Link from 'next/link'
import SuburbLeadForm from '@/components/SuburbLeadForm'
import TrackedTelLink from '@/components/TrackedTelLink'
import type { ChooseRealtorPageModel, CredentialFact } from '@/lib/choose-realtor'

const PHONE_TEL = 'tel:6155512727'

function FactValue({ fact, cta }: { fact: CredentialFact; cta: string }) {
  if (!fact.href) return <>{fact.value}</>
  if (fact.href.startsWith('tel:')) {
    return (
      <TrackedTelLink
        href={fact.href}
        className="font-semibold text-black underline underline-offset-4"
        aria-label={`Call Joshua at ${fact.value}`}
        data-cta={cta}
      >
        {fact.value}
      </TrackedTelLink>
    )
  }
  if (fact.external) {
    return (
      <a
        href={fact.href}
        className="font-semibold text-black underline underline-offset-4"
        target="_blank"
        rel="noopener noreferrer"
      >
        {fact.value}
      </a>
    )
  }
  return (
    <Link href={fact.href} className="font-semibold text-black underline underline-offset-4">
      {fact.value}
    </Link>
  )
}

export default function ChooseRealtorPage({ page }: { page: ChooseRealtorPageModel }) {
  const callCta = `choose-${page.id}-call`
  return (
    <>
      {page.jsonLd.map((block) => (
        <script
          key={String(block['@type'])}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
        />
      ))}

      <div className="bg-white">
        <div style={{ backgroundColor: '#0A1628' }} className="text-white py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto">
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 text-xs tracking-widest uppercase font-semibold" style={{ color: '#C8C8C8' }}>
                <li>
                  <Link href="/" className="hover:text-white transition-colors">Home</Link>
                </li>
                <li aria-hidden="true">·</li>
                <li>{page.breadcrumb}</li>
              </ol>
            </nav>
            <p className="text-xs font-semibold tracking-widest uppercase mb-3" style={{ color: '#C8C8C8' }}>
              {page.eyebrow}
            </p>
            <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-[1.05]">
              {page.h1}
            </h1>
            <p className="text-lg mt-5 leading-relaxed" style={{ color: '#E4E4E4' }}>
              {page.dek}
            </p>
            <p className="text-xs mt-4" style={{ color: '#C8C8C8' }}>
              Updated {page.updatedLabel}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4">
              <a
                href="#valuation"
                className="inline-block text-sm font-bold px-8 py-4 tracking-wide text-center"
                style={{ backgroundColor: '#C41E3A', color: '#FFFFFF' }}
              >
                Request a valuation
              </a>
              <TrackedTelLink
                href={PHONE_TEL}
                className="inline-block border text-white text-sm font-bold px-8 py-4 tracking-wide hover:bg-white hover:text-black transition-colors text-center"
                style={{ borderColor: '#FFFFFF' }}
                data-cta={`${callCta}-hero`}
              >
                Call 615-551-2727
              </TrackedTelLink>
            </div>
          </div>
        </div>

        <section aria-labelledby="answer-heading" className="bg-white border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="answer-heading" className="text-xs font-semibold tracking-widest text-neutral-500 uppercase mb-4">
              Short answer
            </h2>
            <div id="answer" className="border-l-4 pl-5 space-y-4" style={{ borderColor: '#C41E3A' }}>
              {page.answer.map((paragraph) => (
                <p key={paragraph} className="text-lg text-black leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </section>

        <section aria-labelledby="credentials-heading" className="bg-[#F5F5F5] border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="credentials-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              What to verify
            </h2>
            <p className="text-neutral-700 text-base leading-relaxed mt-4">{page.credentialIntro}</p>
            <dl className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200 bg-white">
              {page.credentials.map((fact) => (
                <div key={fact.label} className="grid grid-cols-1 sm:grid-cols-[12rem_minmax(0,1fr)] gap-1 sm:gap-6 px-4 py-4">
                  <dt className="text-xs font-semibold tracking-widest uppercase text-neutral-500">{fact.label}</dt>
                  <dd className="text-sm text-black leading-relaxed">
                    <FactValue fact={fact} cta={`${callCta}-facts`} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="checklist-heading" className="bg-white border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="checklist-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              {page.checklistHeading}
            </h2>
            <p className="text-neutral-700 text-base leading-relaxed mt-4">{page.checklistIntro}</p>
            <ol className="mt-8 space-y-6 list-none">
              {page.checklist.map((item, index) => (
                <li key={item.question} className="bg-[#F9F9F9] border border-[#E8E8E8] p-6">
                  <h3 className="text-base font-black text-black">
                    <span className="mr-2" style={{ color: '#C41E3A' }}>{index + 1}.</span>
                    {item.question}
                  </h3>
                  <p className="text-sm text-neutral-700 leading-relaxed mt-3">{item.why}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="market-heading" className="bg-[#F5F5F5] border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="market-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              {page.marketHeading}
            </h2>
            <p className="text-neutral-700 text-base leading-relaxed mt-4">{page.marketIntro}</p>
            <div className="mt-8 overflow-x-auto bg-white border border-[#E8E8E8]">
              <table className="w-full text-sm text-left">
                <caption className="sr-only">{page.marketHeading}, with the source of each figure</caption>
                <thead>
                  <tr className="border-b border-[#E8E8E8]">
                    <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-widest uppercase text-neutral-500">Figure</th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-widest uppercase text-neutral-500">Value</th>
                    <th scope="col" className="px-4 py-3 text-xs font-semibold tracking-widest uppercase text-neutral-500">Source</th>
                  </tr>
                </thead>
                <tbody>
                  {page.marketStats.map((stat) => (
                    <tr key={stat.label} className="border-b border-[#E8E8E8] last:border-b-0">
                      <th scope="row" className="px-4 py-3 font-semibold text-black align-top">{stat.label}</th>
                      <td className="px-4 py-3 text-black align-top whitespace-nowrap">{stat.value}</td>
                      <td className="px-4 py-3 text-neutral-700 align-top">{stat.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed mt-4">{page.marketNote}</p>
            <p className="text-sm text-neutral-700 leading-relaxed mt-3">
              <a href={page.redfinHref} className="font-semibold text-black underline underline-offset-4" target="_blank" rel="noopener noreferrer">
                Redfin Data Center downloads
              </a>
              {' · '}
              <Link href={page.marketHref} className="font-semibold text-black underline underline-offset-4">
                {page.cityName} market report
              </Link>
            </p>
          </div>
        </section>

        <section aria-labelledby="proof-heading" className="bg-white border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="proof-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              {page.proofHeading}
            </h2>
            <p className="text-neutral-700 text-base leading-relaxed mt-4">{page.proofIntro}</p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <caption className="sr-only">
                  {page.proofCount} {page.cityName} listings since {page.proofSinceYear}, street and city only
                </caption>
                <thead>
                  <tr className="border-b border-neutral-200">
                    <th scope="col" className="py-3 pr-4 text-xs font-semibold tracking-widest uppercase text-neutral-500">Street</th>
                    <th scope="col" className="py-3 pr-4 text-xs font-semibold tracking-widest uppercase text-neutral-500">City</th>
                    <th scope="col" className="py-3 pr-4 text-xs font-semibold tracking-widest uppercase text-neutral-500">Sold</th>
                    <th scope="col" className="py-3 text-xs font-semibold tracking-widest uppercase text-neutral-500">Days on market</th>
                  </tr>
                </thead>
                <tbody>
                  {page.proofRows.map((row) => (
                    <tr key={`${row.street}-${row.closeDate}`} className="border-b border-neutral-200">
                      <th scope="row" className="py-3 pr-4 font-semibold text-black">{row.street}</th>
                      <td className="py-3 pr-4 text-neutral-700">{row.city}</td>
                      <td className="py-3 pr-4 text-neutral-700">{row.soldLabel}</td>
                      <td className="py-3 text-neutral-700">
                        {row.daysOnMarket} {row.daysOnMarket === 1 ? 'day' : 'days'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-neutral-700 leading-relaxed mt-4">{page.proofNote}</p>
          </div>
        </section>

        <section aria-labelledby="fit-heading" className="bg-[#F5F5F5] border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="fit-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              {page.fitHeading}
            </h2>
            <div className="mt-4 space-y-4">
              {page.fit.map((paragraph) => (
                <p key={paragraph} className="text-neutral-700 text-base leading-relaxed">{paragraph}</p>
              ))}
            </div>
            <ul className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {page.neighborhoods.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="block bg-white border border-[#E8E8E8] p-5 hover:border-black transition-colors h-full">
                    <span className="block text-base font-black text-black">{link.title}</span>
                    <span className="block text-sm text-neutral-700 leading-relaxed mt-2">{link.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="text-sm text-neutral-700 leading-relaxed mt-6">
              <Link href={page.otherGuide.href} className="font-semibold text-black underline underline-offset-4">
                {page.otherGuide.title}
              </Link>
              {' '}
              {page.otherGuide.body}
            </p>
            {(page.relatedGuides ?? []).map((guide) => (
              <p key={guide.href} className="text-sm text-neutral-700 leading-relaxed mt-3">
                <Link href={guide.href} className="font-semibold text-black underline underline-offset-4">
                  {guide.title}
                </Link>
                {' '}
                {guide.body}
              </p>
            ))}
          </div>
        </section>

        <section aria-labelledby="paths-heading" className="bg-white border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="paths-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              {page.pathsHeading}
            </h2>
            <p className="text-neutral-700 text-base leading-relaxed mt-4">{page.pathsIntro}</p>
            <ul className="mt-8 space-y-4">
              {page.paths.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="block border border-[#E8E8E8] p-6 hover:border-black transition-colors">
                    <span className="block text-lg font-black text-black">{link.title}</span>
                    <span className="block text-sm text-neutral-700 leading-relaxed mt-2">{link.body}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="faq-heading" className="bg-[#F5F5F5] border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h2 id="faq-heading" className="text-2xl sm:text-3xl font-black text-black tracking-tight">
              {page.cityName} realtor questions
            </h2>
            <div className="mt-8 space-y-6">
              {page.faqs.map((faq) => (
                <div key={faq.q} className="bg-white p-6 sm:p-8 border-l-4" style={{ borderColor: '#0A1628' }}>
                  <h3 className="text-base font-black text-black">{faq.q}</h3>
                  <p className="text-sm text-neutral-700 leading-relaxed mt-3">{faq.a}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="valuation" aria-labelledby="valuation-heading" className="text-white py-16 px-4 sm:px-6 lg:px-8 scroll-mt-24" style={{ backgroundColor: '#0A1628' }}>
          <div className="max-w-3xl mx-auto">
            <h2 id="valuation-heading" className="text-3xl font-black tracking-tight">{page.formHeading}</h2>
            <p className="mt-3 text-sm leading-relaxed" style={{ color: '#E4E4E4' }}>
              Same-day reply from Joshua Fink at Compass. Or call{' '}
              <TrackedTelLink
                href={PHONE_TEL}
                className="font-semibold text-white underline underline-offset-4"
                aria-label="Call Joshua at 615-551-2727"
                data-cta={`${callCta}-form`}
              >
                615-551-2727
              </TrackedTelLink>
              . Office: Compass, 8119 Isabella Lane Suite 105, Brentwood, TN 37027. TREC #351484.
            </p>
            <div className="mt-8 bg-white p-6 sm:p-8 text-black">
              <SuburbLeadForm
                successTitle="Request sent"
                successMessage={
                  <>
                    Joshua will follow up about your {page.cityName} home. For a faster answer, call{' '}
                    <TrackedTelLink
                      href={PHONE_TEL}
                      className="font-semibold text-black underline"
                      data-cta={`${callCta}-success`}
                    >
                      615-551-2727
                    </TrackedTelLink>
                    .
                  </>
                }
                resetLabel="Submit another"
              >
                <input type="hidden" name="lead_type" value="sell" />
                <input type="hidden" name="subject" value="sell" />
                <input type="hidden" name="suburb" value={page.cityName} />
                <input type="hidden" name="source" value={`choose-realtor-${page.id}`} />

                <div>
                  <label htmlFor={`${page.id}-name`} className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">
                    Full name *
                  </label>
                  <input
                    type="text"
                    id={`${page.id}-name`}
                    name="name"
                    required
                    placeholder="Jane Smith"
                    autoComplete="name"
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#6B6B6B] focus:outline-none focus:border-black transition-colors"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor={`${page.id}-phone`} className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">
                      Phone
                    </label>
                    <input
                      type="tel"
                      id={`${page.id}-phone`}
                      name="phone"
                      placeholder="615-555-0000"
                      autoComplete="tel"
                      className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#6B6B6B] focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                  <div>
                    <label htmlFor={`${page.id}-email`} className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">
                      Email (optional)
                    </label>
                    <input
                      type="email"
                      id={`${page.id}-email`}
                      name="email"
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#6B6B6B] focus:outline-none focus:border-black transition-colors"
                    />
                  </div>
                </div>
                <p className="text-xs text-neutral-600">Phone or email — whichever you prefer.</p>
                <div>
                  <label htmlFor={`${page.id}-address`} className="block text-xs font-semibold text-black tracking-widest uppercase mb-2">
                    Property address *
                  </label>
                  <input
                    type="text"
                    id={`${page.id}-address`}
                    name="property_address"
                    required
                    placeholder={page.addressPlaceholder}
                    autoComplete="street-address"
                    className="w-full border border-[#E8E8E8] px-4 py-3 text-sm text-black placeholder-[#6B6B6B] focus:outline-none focus:border-black transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full sm:w-auto text-white text-sm font-bold px-10 py-4 tracking-wide"
                  style={{ backgroundColor: '#C41E3A' }}
                >
                  {page.formButton}
                </button>
              </SuburbLeadForm>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
