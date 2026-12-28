import React from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolGuide } from '@/components/ToolGuide';
import { ToolCard } from '@/components/ToolCard';
import { getCategoryHubById } from '@/lib/category-hubs';
import { M1A_GUIDES } from '@/lib/m1a-guides';
import { getM1ASeo } from '@/lib/m1a-seo';
import { getToolBySlug, getToolsByCategory } from '@/lib/platform-tools';
import { SITE_CONFIG } from '@/lib/site-config';

interface MultiCategoryToolShellProps {
  slug: string;
  children: React.ReactNode;
}

/**
 * Page frame for the browser tools added in M1-A. The words (H1, intro,
 * steps, FAQ) come from m1a-seo; the breadcrumb and related tools come from
 * the tool registry, so a tool only has to be described once.
 */
export function MultiCategoryToolShell({ slug, children }: MultiCategoryToolShellProps) {
  const seo = getM1ASeo(slug);
  const tool = getToolBySlug(slug);
  if (!tool) throw new Error(`Tool ${slug} is not in the registry`);

  const hub = tool.category === 'esign' ? undefined : getCategoryHubById(tool.category);
  const inCategory = getToolsByCategory(tool.category).filter((t) => t.slug !== slug);
  const related = [
    ...inCategory.filter((t) => t.group === tool.group),
    ...inCategory.filter((t) => t.group !== tool.group),
  ].slice(0, 6);

  const pageUrl = `${SITE_CONFIG.url}/${slug}`;
  const appJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tool.navLabel,
    description: seo.description,
    url: pageUrl,
    applicationCategory: seo.applicationCategory,
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript. Works in current versions of Chrome, Edge, Firefox and Safari.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: seo.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-white py-10 dark:bg-surface">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            ...(hub ? [{ label: hub.name, href: `/${hub.slug}` }] : []),
            { label: tool.navLabel },
          ]}
        />

        <div className="mb-8 flex flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Runs in your browser &bull; Nothing uploaded
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{seo.h1}</h1>
          {seo.subtitle && <p className="text-sm font-semibold text-ink-muted">{seo.subtitle}</p>}
          <p className="max-w-3xl text-base text-ink-muted">{seo.intro}</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-6">
          {children}
        </div>

        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-ink">How to use the {tool.navLabel.toLowerCase()} tool</h2>
          <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {seo.howTo.map((step, idx) => (
              <li
                key={idx}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm text-ink-muted dark:border-white/10 dark:bg-white/5"
              >
                <span className="mb-1 block font-bold text-brand-600">Step {idx + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </section>

        {(M1A_GUIDES[slug] ?? []).map((section) => (
          <ToolGuide key={section.heading} section={section} />
        ))}

        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-ink">Frequently asked questions</h2>
          <dl className="mt-4 space-y-4">
            {seo.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-slate-100 bg-slate-50 p-5 dark:border-white/10 dark:bg-white/5"
              >
                <dt className="font-bold text-ink">{faq.question}</dt>
                <dd className="mt-1.5 text-sm leading-relaxed text-ink-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        {related.length > 0 && (
          <section className="mt-14 border-t border-slate-100 pt-10 dark:border-white/10">
            <h2 className="font-display text-xl font-bold text-ink">Related tools</h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((t) => (
                <ToolCard key={t.id} tool={t} href={t.href} label={t.navLabel} />
              ))}
            </div>
            {hub && (
              <p className="mt-6 text-sm">
                <Link href={`/${hub.slug}`} className="font-semibold text-brand-600 hover:underline">
                  See all {hub.name.toLowerCase()} →
                </Link>
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
