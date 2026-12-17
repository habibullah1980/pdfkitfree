import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolCard } from '@/components/ToolCard';
import { CATEGORY_HUBS, type CategoryHubDefinition } from '@/lib/category-hubs';
import { getToolsForCategory } from '@/lib/platform-tools';
import { SITE_CONFIG } from '@/lib/site-config';
import { Lock, ArrowRight } from 'lucide-react';

interface CategoryHubLayoutProps {
  hub: CategoryHubDefinition;
  upcomingNote?: string;
}

export function CategoryHubLayout({ hub, upcomingNote }: CategoryHubLayoutProps) {
  const tools = getToolsForCategory(hub.id);
  const siblingHubs = CATEGORY_HUBS.filter((h) => h.id !== hub.id && h.indexable);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: hub.name,
    description: hub.description,
    url: `${SITE_CONFIG.url}/${hub.slug}`,
  };

  return (
    <div className="min-h-screen bg-white py-12 dark:bg-surface">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: hub.name }]} />

        <div className="mb-10 max-w-3xl">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${hub.tintClass}`}>
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            100% Browser-Side &bull; Zero Uploads
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            {hub.name}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">{hub.description}</p>
        </div>

        {tools.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} href={tool.href} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-white/10 dark:bg-white/5">
            <h2 className="text-lg font-bold text-ink">Scheduled for Upcoming Milestone</h2>
            <p className="mt-2 text-sm text-ink-muted">
              {upcomingNote || 'Dedicated browser-side tools for this category are scheduled for upcoming releases.'}
            </p>
          </div>
        )}

        {!hub.indexable && tools.length > 0 && upcomingNote && (
          <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-ink-muted dark:border-white/10 dark:bg-white/5">
            {upcomingNote}
          </div>
        )}

        <section className="mt-16 border-t border-slate-100 pt-10 dark:border-white/10">
          <h2 className="font-display text-xl font-bold text-ink">Explore Other Tool Categories</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {siblingHubs.map((other) => (
              <Link
                key={other.id}
                href={`/${other.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-600 hover:text-brand-600 dark:border-white/10 dark:bg-white/5"
              >
                {other.name}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
