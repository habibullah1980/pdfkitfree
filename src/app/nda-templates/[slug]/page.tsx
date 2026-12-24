import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { NdaTemplateActions } from '@/components/NdaTemplateActions';
import { NdaPageContent } from '@/components/landing/NdaPageContent';
import { ToolJsonLd } from '@/components/landing/ToolJsonLd';
import { NDA_TEMPLATE_PAGES, getNdaTemplatePage } from '@/lib/nda-template-pages';
import { blankDetails, buildNdaText, lineStyles, type LineStyle } from '@/lib/nda-templates';
import { SITE_CONFIG } from '@/lib/site-config';

interface Props {
  params: { slug: string };
}

export const dynamicParams = false;

export function generateStaticParams() {
  return NDA_TEMPLATE_PAGES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Props): Metadata {
  const page = getNdaTemplatePage(params.slug);
  if (!page) return { title: 'Not found' };
  const path = `/nda-templates/${page.slug}`;
  return {
    title: { absolute: page.metaTitle },
    description: page.metaDescription,
    alternates: { canonical: path },
    openGraph: { title: page.metaTitle, description: page.metaDescription, url: `${SITE_CONFIG.url}${path}`, type: 'website' },
  };
}

const LINE_CLASS: Record<Exclude<LineStyle, 'blank' | 'title'>, string> = {
  heading: 'mt-6 font-bold text-ink',
  party: 'mt-4 font-bold text-ink',
  text: 'mt-2 text-ink-soft',
};

export default function NdaTemplatePage({ params }: Props) {
  const page = getNdaTemplatePage(params.slug);
  if (!page) notFound();
  const path = `/nda-templates/${page.slug}`;
  const text = buildNdaText(page.kind, blankDetails(page.kind));

  return (
    <>
      <ToolJsonLd name={page.h1} path={path} description={page.summary} applicationCategory="BusinessApplication" faqs={page.faqs} />
      <div className="pk-tool-hero bg-[radial-gradient(800px_420px_at_92%_0%,#FFE7A8_0%,rgba(255,231,168,0)_62%),radial-gradient(600px_400px_at_0%_0%,#FFD9CC_0%,rgba(255,217,204,0)_60%),linear-gradient(#E6E4FF,#F3F2FF_420px,#fff_760px)] py-10">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ label: 'NDA templates', href: '/nda-templates' }, { label: page.name }]} />
          <header className="mb-8 mt-2">
            <h1 className="text-4xl font-extrabold leading-tight text-ink sm:text-5xl">{page.h1}</h1>
            <p className="mt-3 max-w-3xl text-lg leading-relaxed text-ink-soft">{page.intro}</p>
          </header>

          <NdaTemplateActions text={text} fileName={`${page.slug}-template`} />

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
            <article aria-label={`${page.name} text`} className="rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-6 leading-relaxed shadow-sm sm:p-10">
              {lineStyles(text).map((line, i) => {
                if (line.style === 'blank') return null;
                if (line.style === 'title') return <h2 key={i} className="text-center text-xl font-extrabold text-ink">{line.text}</h2>;
                const Tag = line.style === 'heading' ? 'h3' : 'p';
                return <Tag key={i} className={LINE_CLASS[line.style]}>{line.text}</Tag>;
              })}
            </article>

            <aside className="space-y-4 lg:sticky lg:top-24">
              <div className="rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-5">
                <h2 className="font-bold text-ink">Rather fill in a form?</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">Type the names and dates once and sign on the same page. Needs a free account.</p>
                <Link href={`/nda-esign?tab=generate&type=${page.kind}`} className="mt-3 inline-flex items-center gap-1.5 font-bold text-brand-600 hover:underline">
                  Fill in the {page.name.replace(/^[MOE]/, (c) => c.toLowerCase())} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-5">
                <h2 className="font-bold text-ink">Ready to sign?</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">Save your finished Word file as a PDF, then add your signature. No account needed.</p>
                <Link href="/nda-generator" className="mt-3 inline-flex items-center gap-1.5 font-bold text-brand-600 hover:underline">
                  Sign the NDA <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="rounded-3xl bg-[#FFF1CC] p-5 text-sm leading-relaxed text-ink-soft">
                This template is general information, not legal advice. Laws differ between countries, so ask a lawyer when a lot depends on it.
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
        stepsHeading={`How to use the ${page.name.replace(/^[MOE]/, (c) => c.toLowerCase())} template`}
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
          ...NDA_TEMPLATE_PAGES.filter((p) => p.slug !== page.slug).map((p) => ({ href: `/nda-templates/${p.slug}`, label: `${p.name} template` })),
          { href: '/nda-esign', label: 'NDA generator' },
          { href: '/nda-generator', label: 'Sign an NDA without an account' },
          { href: '/tools/word-to-pdf', label: 'Convert Word to PDF' },
          { href: '/blog/one-way-vs-mutual-nda', label: 'Guide: one-way or mutual NDA?' },
          { href: '/blog/how-to-create-and-sign-an-nda-online', label: 'Guide: create and sign an NDA' },
        ]}
      />
    </>
  );
}
