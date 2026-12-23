import React from 'react';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { ToolCard } from '@/components/ToolCard';
import { CATEGORY_HUBS, type CategoryHubDefinition } from '@/lib/category-hubs';
import { getToolPagePath, getToolsByGroup, getTotalToolCount } from '@/lib/platform-tools';
import { groupAnchor } from '@/lib/nav-categories';
import { SIZE_TARGETS, VIDEO_SIZE_TARGETS, IMAGE_SIZE_TARGETS, type SizeTarget } from '@/lib/size-targets';
import { getBlogPostBySlug } from '@/lib/blog-data';
import { HUB_CONTENT } from '@/lib/hub-content';
import { SITE_CONFIG } from '@/lib/site-config';
import { Lock, ArrowRight } from 'lucide-react';

interface CategoryHubLayoutProps {
  hub: CategoryHubDefinition;
  /** Extra sections after the tool groups (the PDF hub adds eSign). */
  children?: React.ReactNode;
}

const SIZE_CHIPS: Record<NonNullable<CategoryHubDefinition['sizeRoute']>, { list: SizeTarget[]; slugs: string[]; noun: string }> = {
  'compress-pdf-to': { list: SIZE_TARGETS, slugs: ['100kb', '200kb', '500kb', '1mb'], noun: 'PDF' },
  'compress-video-to': { list: VIDEO_SIZE_TARGETS, slugs: ['10mb', '16mb', '25mb', '50mb'], noun: 'video' },
  'compress-image-to': { list: IMAGE_SIZE_TARGETS, slugs: ['20kb', '50kb', '100kb', '200kb'], noun: 'image' },
};


export function CategoryHubLayout({ hub, children }: CategoryHubLayoutProps) {
  const groups = getToolsByGroup(hub.id);
  const tools = groups.flatMap((g) => g.tools);
  const otherHubs = CATEGORY_HUBS.filter((h) => h.id !== hub.id);
  const sizes = hub.sizeRoute ? SIZE_CHIPS[hub.sizeRoute] : null;
  const guides = hub.guideSlugs.map((s) => getBlogPostBySlug(s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const url = `${SITE_CONFIG.url}/${hub.slug}`;
  const content = HUB_CONTENT[hub.id];

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: hub.name,
    description: hub.metaDescription,
    url,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: tools.length,
      itemListElement: tools.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: t.navLabel,
        url: `${SITE_CONFIG.url}${getToolPagePath(t)}`,
      })),
    },
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <div className="min-h-screen bg-white py-12 dark:bg-surface">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: hub.name, href: `/${hub.slug}` }]} />

        <div className="mb-8 max-w-3xl">
          <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-bold ${hub.category.badgeClass}`}>
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            {hub.id === 'video' ? 'Most videos stay on your device' : <>Runs in your browser &bull; Nothing uploaded</>}
          </span>
          <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{hub.name}</h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">{hub.description}</p>
        </div>

        {groups.length > 1 && (
          <nav aria-label={`${hub.shortName} tool groups`} className="mb-10 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
            {groups.map(({ group, tools: groupTools }) => (
              <a
                key={group}
                href={`#${groupAnchor(group)}`}
                className="inline-flex items-center rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
              >
                {group} <span className="ml-1.5 text-slate-500">{groupTools.length}</span>
              </a>
            ))}
          </nav>
        )}

        <div className="space-y-12">
          {groups.map(({ group, tools: groupTools }) => (
            <section key={group} id={groupAnchor(group)} className="scroll-mt-24">
              {groups.length > 1 && <h2 className="mb-5 font-display text-xl font-bold text-ink sm:text-2xl">{group}</h2>}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {groupTools.map((tool) => (
                  <ToolCard key={tool.id} tool={tool} href={tool.href} label={tool.navLabel} tintClass={hub.category.cardTintClass} />
                ))}
              </div>
            </section>
          ))}
        </div>

        {sizes && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-ink">Popular sizes</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {sizes.slugs
                .map((slug) => sizes.list.find((t) => t.slug === slug))
                .filter((t): t is SizeTarget => Boolean(t))
                .map((t) => (
                  <Link
                    key={t.slug}
                    href={`/${hub.sizeRoute}/${t.slug}`}
                    className="inline-flex items-center rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-600 hover:text-brand-600"
                  >
                    Compress {sizes.noun} to {t.label}
                  </Link>
                ))}
            </div>
          </section>
        )}

        {children}

        <section className="mt-16">
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">{content.heading}</h2>
          <ul className="mt-5 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {content.picks.map((pick) => (
              <li key={pick.need}>
                <h3 className="font-bold text-ink">{pick.need}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-ink-muted">{pick.text}</p>
                <Link href={pick.href} className="mt-2 inline-block font-bold text-brand-600 hover:underline">
                  {pick.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {guides.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-ink">Guides</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((post) => (
                <li key={post.slug}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="block h-full rounded-2xl border border-slate-200 p-4 text-sm font-semibold text-ink transition hover:border-brand-600 hover:text-brand-600"
                  >
                    {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-16 max-w-3xl">
          <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">Frequently asked questions</h2>
          <dl className="mt-5 divide-y divide-slate-200 dark:divide-white/10">
            {content.faqs.map((faq) => (
              <div key={faq.question} className="py-4">
                <dt className="font-bold text-ink">{faq.question}</dt>
                <dd className="mt-1.5 leading-relaxed text-ink-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-16 border-t border-slate-100 pt-10 dark:border-white/10">
          <h2 className="font-display text-xl font-bold text-ink">Other categories</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {otherHubs.map((other) => (
              <Link
                key={other.id}
                href={`/${other.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-600 hover:text-brand-600"
              >
                {other.name}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            ))}
            <Link
              href="/all-tools"
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-ink transition hover:border-brand-600 hover:text-brand-600"
            >
              All {getTotalToolCount()} tools
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
