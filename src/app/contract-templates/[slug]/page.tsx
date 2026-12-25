import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import { AgreementText } from '@/components/AgreementText';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NdaTemplateActions } from '@/components/NdaTemplateActions';
import { NdaPageContent } from '@/components/landing/NdaPageContent';
import { ToolJsonLd } from '@/components/landing/ToolJsonLd';
import { CONTRACT_TEMPLATES, getContractTemplate } from '@/lib/contract-templates';
import { SITE_CONFIG } from '@/lib/site-config';

interface Props {
  params: { slug: string };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return CONTRACT_TEMPLATES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const page = getContractTemplate(params.slug);
  if (!page) return { title: 'Not found' };
  const path = `/contract-templates/${page.slug}`;
  return {
    title: { absolute: page.metaTitle },
    description: page.metaDescription,
    alternates: { canonical: path },
    openGraph: { title: page.metaTitle, description: page.metaDescription, url: `${SITE_CONFIG.url}${path}`, type: 'website' },
  };
}

export default function ContractTemplatePage({ params }: Props) {
  const page = getContractTemplate(params.slug);
  if (!page) notFound();
  const path = `/contract-templates/${page.slug}`;

  return (
    <>
      <ToolJsonLd name={page.h1} path={path} description={page.summary} applicationCategory="BusinessApplication" faqs={page.faqs} />
      <div className="pk-tool-hero bg-[radial-gradient(800px_420px_at_92%_0%,#FFE7A8_0%,rgba(255,231,168,0)_62%),radial-gradient(600px_400px_at_0%_0%,#FFD9CC_0%,rgba(255,217,204,0)_60%),linear-gradient(#E6E4FF,#F3F2FF_420px,#fff_760px)] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'Contract templates', href: '/contract-templates' }, { label: page.name }]} />
          <header className="mb-8 mt-2">
            <h1 className="text-4xl font-extrabold leading-tight text-ink sm:text-5xl">{page.h1}</h1>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-soft">{page.intro}</p>
          </header>

          <NdaTemplateActions text={page.text} fileName={`${page.slug}-template`} />

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
            <AgreementText name={page.name} text={page.text} />

            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-5">
                <h2 className="font-bold text-ink">Ready to sign?</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">Save your finished Word file as a PDF, then add your signature. No account needed.</p>
                <Link href="/tools/sign-pdf" className="mt-3 inline-flex items-center gap-1.5 font-bold text-brand-600 hover:underline">
                  Sign a PDF <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="rounded-3xl bg-[#FFF1CC] p-5 text-sm leading-relaxed text-ink-soft">
                This template is general information, not legal advice, and no lawyer has checked it for your country. Ask a local lawyer when a lot depends on it.
              </p>
            </aside>
          </div>

          <section className="mt-12">
            <h2 className="text-2xl font-extrabold text-ink">When to use it</h2>
            <ul className="mt-4 space-y-3">
              {page.whenToUse.map((item) => (
                <li key={item} className="flex items-start gap-3 text-ink-soft">
                  <Check className="mt-1 h-5 w-5 flex-none text-teal-600" aria-hidden="true" /> {item}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <NdaPageContent
        stepsHeading={`How to use the ${page.name.toLowerCase()} template`}
        steps={[
          ['Download it', 'Take the Word file if you want to change it, in A4 or US Letter.'],
          ['Fill in the brackets', 'Replace every part in square brackets, such as [Company name], and read the whole text.'],
          ['Sign it', 'Save it as a PDF, add your signature online and send it to the other side.'],
        ]}
        sections={[
          { heading: 'What the main clauses mean', items: page.clauses },
          { heading: 'Before you send it', paragraphs: page.tips },
        ]}
        faqs={page.faqs}
        links={[
          ...CONTRACT_TEMPLATES.filter((t) => t.slug !== page.slug).map((t) => ({ href: `/contract-templates/${t.slug}`, label: `${t.name} template` })),
          { href: '/nda-templates', label: 'NDA templates' },
          { href: '/tools/sign-pdf', label: 'Sign a PDF' },
          { href: '/tools/word-to-pdf', label: 'Convert Word to PDF' },
          { href: '/blog/electronic-signature-legality-guide', label: 'Guide: are electronic signatures legal?' },
        ]}
      />
    </>
  );
}
