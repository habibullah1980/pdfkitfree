import React from 'react';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolCard } from '@/components/ToolCard';
import { getCategoryHubById } from '@/lib/category-hubs';
import { getToolsForCategory, type PlatformCategoryId } from '@/lib/platform-tools';
import { SITE_CONFIG } from '@/lib/site-config';
import { Lock } from 'lucide-react';

export interface ToolFaqItem {
  question: string;
  answer: string;
}

interface MultiCategoryToolShellProps {
  slug: string;
  title: string;
  description: string;
  category: PlatformCategoryId;
  applicationCategory?: string;
  howToSteps?: string[];
  faqs?: ToolFaqItem[];
  children: React.ReactNode;
}

export function MultiCategoryToolShell({
  slug,
  title,
  description,
  category,
  applicationCategory = 'UtilitiesApplication',
  howToSteps = [],
  faqs = [],
  children,
}: MultiCategoryToolShellProps) {
  const hub = getCategoryHubById(category);
  const siblingTools = getToolsForCategory(category)
    .filter((t) => t.slug !== slug)
    .slice(0, 6);

  const softwareJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: title,
    description,
    url: `${SITE_CONFIG.url}/${slug}`,
    applicationCategory,
    operatingSystem: 'Any',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <div className="min-h-screen bg-white py-10 dark:bg-surface">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareJsonLd) }} />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[
            ...(hub ? [{ label: hub.name, href: `/${hub.slug}` }] : []),
            { label: title },
          ]}
        />

        <div className="mb-8 flex flex-col gap-3">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-600">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            100% Client-Side &bull; Nothing Uploaded
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
          <p className="max-w-3xl text-base text-ink-muted">{description}</p>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-6">
          {children}
        </div>

        {howToSteps.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-ink">How to Use {title}</h2>
            <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {howToSteps.map((step, idx) => (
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
        )}

        {faqs.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-ink">Frequently Asked Questions</h2>
            <dl className="mt-4 space-y-4">
              {faqs.map((faq) => (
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
        )}

        {siblingTools.length > 0 && (
          <section className="mt-14 border-t border-slate-100 pt-10 dark:border-white/10">
            <h2 className="font-display text-xl font-bold text-ink">
              More in {hub ? hub.name : 'PDFKitFree'}
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {siblingTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} href={tool.href} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
