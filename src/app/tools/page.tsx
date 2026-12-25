import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';
import { ESIGN_MENU } from '@/lib/nav-categories';

export const metadata = buildHubMetadata('tools');

export default function PdfToolsHubPage() {
  const hub = getCategoryHubBySlug('tools')!;
  return (
    <CategoryHubLayout hub={hub}>
      <section className="mt-12" id="esign">
        <h2 className="font-display text-xl font-bold text-ink">eSign</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ESIGN_MENU.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group flex flex-col gap-1 rounded-2xl border border-slate-200 p-5 transition hover:border-brand-600"
            >
              <span className="font-bold text-ink group-hover:text-brand-600">{item.label}</span>
              <span className="text-sm text-ink-muted">{item.description}</span>
              <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-brand-600">
                Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </CategoryHubLayout>
  );
}
