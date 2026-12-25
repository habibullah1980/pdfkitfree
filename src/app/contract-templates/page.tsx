import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NdaPageContent } from '@/components/landing/NdaPageContent';
import { ToolJsonLd } from '@/components/landing/ToolJsonLd';
import { CONTRACT_TEMPLATES, CONTRACT_TEMPLATES_INDEX } from '@/lib/contract-templates';
import { SITE_CONFIG } from '@/lib/site-config';

const PATH = '/contract-templates';
const { metaTitle: title, metaDescription: description, faqs } = CONTRACT_TEMPLATES_INDEX;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function ContractTemplatesPage() {
  return (
    <>
      <ToolJsonLd name="Free Contract Templates" path={PATH} description="Contractor agreement, rental agreement and job offer letter in Word and PDF." applicationCategory="BusinessApplication" faqs={faqs} />
      <div className="pk-tool-hero bg-[radial-gradient(800px_420px_at_92%_0%,#FFE7A8_0%,rgba(255,231,168,0)_62%),radial-gradient(600px_400px_at_0%_0%,#FFD9CC_0%,rgba(255,217,204,0)_60%),linear-gradient(#E6E4FF,#F3F2FF_420px,#fff_760px)] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Contract templates' }]} />
          <header className="mb-8 mt-2">
            <h1 className="text-4xl font-extrabold leading-tight text-ink sm:text-5xl">Free Contract Templates</h1>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-soft">
              Pick a contract, read the full text and download it in Word or PDF. No account and no watermark.
            </p>
          </header>
          <ul className="grid gap-4 md:grid-cols-3">
            {CONTRACT_TEMPLATES.map((page) => (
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
        stepsHeading="From template to signed contract"
        steps={[
          ['Choose a template', 'Open it and read the full text on the page before you download anything.'],
          ['Fill it in', 'Edit the Word file and replace every part in square brackets.'],
          ['Sign it', 'Save it as a PDF, add your signature online and send it to the other side.'],
        ]}
        sections={[
          {
            heading: 'What makes a contract clear',
            items: [
              ['Names that match', 'Use full legal names and addresses, so nobody can doubt who agreed.'],
              ['Numbers and dates', 'Write amounts with the currency, and dates with the month as a word, because 03/04 means different days in different countries.'],
              ['What happens if it goes wrong', 'Late payment, damage and ending early are easier to settle when they are written down first.'],
              ['A copy for everyone', 'Each side should keep the same signed version.'],
            ],
          },
          {
            heading: 'Before you rely on a template',
            paragraphs: [
              'These are general texts and not legal advice. No lawyer has checked them for your country, and local law can override what a contract says, above all for homes and jobs.',
              'For a large amount of money, a long period or two different countries, have a local lawyer read the final version.',
            ],
          },
        ]}
        faqs={faqs}
        links={[
          { href: '/nda-templates', label: 'NDA templates' },
          { href: '/tools/sign-pdf', label: 'Sign a PDF' },
          { href: '/tools/word-to-pdf', label: 'Convert Word to PDF' },
          { href: '/invoice-generator', label: 'Invoice generator' },
          { href: '/blog/electronic-signature-legality-guide', label: 'Guide: are electronic signatures legal?' },
        ]}
      />
    </>
  );
}
