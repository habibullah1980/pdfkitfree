import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NdaPageContent } from '@/components/landing/NdaPageContent';
import { ToolJsonLd } from '@/components/landing/ToolJsonLd';
import { NDA_TEMPLATE_PAGES, NDA_TEMPLATES_INDEX } from '@/lib/nda-template-pages';
import { SITE_CONFIG } from '@/lib/site-config';

const PATH = '/nda-templates';
const { metaTitle: title, metaDescription: description, faqs } = NDA_TEMPLATES_INDEX;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function NdaTemplatesPage() {
  return (
    <>
      <ToolJsonLd name="Free NDA Templates" path={PATH} description="Mutual, one-way and employee NDA templates in Word and PDF." applicationCategory="BusinessApplication" faqs={faqs} />
      <div className="pk-tool-hero bg-[radial-gradient(800px_420px_at_92%_0%,#FFE7A8_0%,rgba(255,231,168,0)_62%),radial-gradient(600px_400px_at_0%_0%,#FFD9CC_0%,rgba(255,217,204,0)_60%),linear-gradient(#E6E4FF,#F3F2FF_420px,#fff_760px)] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'NDA templates' }]} />
          <header className="mb-8 mt-2">
            <h1 className="text-4xl font-extrabold leading-tight text-ink sm:text-5xl">Free NDA Templates</h1>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-soft">
              Choose the agreement that fits, read the full text and download it in Word or PDF. No account and no watermark.
            </p>
          </header>
          <ul className="grid gap-4 md:grid-cols-3">
            {NDA_TEMPLATE_PAGES.map((page) => (
              <li key={page.slug} className="relative flex flex-col rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-6 transition hover:border-brand-600">
                <h2 className="text-xl font-extrabold text-ink">
                  <Link href={`${PATH}/${page.slug}`} className="after:absolute after:inset-0 after:rounded-3xl">
                    {page.name}
                  </Link>
                </h2>
                <p className="mt-2 leading-relaxed text-ink-soft">{page.summary}</p>
                <p className="mt-4 text-sm font-bold text-ink">For example</p>
                <p className="mt-1 flex-1 text-sm leading-relaxed text-ink-muted">{page.whenToUse[0]}</p>
                <span className="mt-5 inline-flex items-center gap-1.5 font-bold text-brand-600" aria-hidden="true">
                  Open template <ArrowRight className="h-4 w-4" />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <NdaPageContent
        stepsHeading="From template to signed NDA"
        steps={[
          ['Choose a template', 'Mutual if both sides share, one-way if only one does, employee for people you hire.'],
          ['Fill it in', 'Edit the Word file, or let the NDA generator place the names and dates for you.'],
          ['Sign it', 'Add your signature to the PDF online, then send it to the other side to sign.'],
        ]}
        sections={[
          {
            heading: 'What a good NDA needs',
            items: [
              ['The right names', 'Use registered company names and full personal names, with addresses.'],
              ['A clear purpose', 'Say why the information is shared. This decides what the other side may do with it.'],
              ['A sensible time limit', 'Choose how many years the duty lasts. A period that is too long is harder to agree on and, in some places, harder to enforce.'],
              ['Exceptions', 'Public information and facts the other side already knew should not be covered. All three templates include this.'],
            ],
          },
          {
            heading: 'What these templates do not do',
            paragraphs: [
              'They are general texts in English and not legal advice. They do not settle who owns the work someone does for you, and they contain no non-compete clause.',
              'If a lot of money is involved, or the two sides are in different countries, have a lawyer read the final version before anyone signs.',
            ],
          },
        ]}
        faqs={faqs}
        links={[
          { href: '/nda-esign', label: 'NDA generator' },
          { href: '/nda-generator', label: 'Sign an NDA without an account' },
          { href: '/tools/sign-pdf', label: 'Sign any PDF' },
          { href: '/blog/one-way-vs-mutual-nda', label: 'Guide: one-way or mutual NDA?' },
          { href: '/blog/how-to-create-and-sign-an-nda-online', label: 'Guide: create and sign an NDA' },
          { href: '/blog/electronic-signature-legality-guide', label: 'Guide: are electronic signatures legal?' },
        ]}
      />
    </>
  );
}
