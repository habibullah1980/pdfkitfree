import React from 'react';
import Link from 'next/link';
import type { Faq } from '@/components/landing/ToolJsonLd';

export interface NdaPageContentProps {
  stepsHeading: string;
  steps: [string, string][];
  sections: { heading: string; paragraphs?: string[]; items?: [string, string][] }[];
  faqs: Faq[];
  links: { href: string; label: string }[];
}

/** Text below the NDA tools, rendered on the server so search engines can read it. */
export function NdaPageContent({ stepsHeading, steps, sections, faqs, links }: NdaPageContentProps) {
  return (
    <div className="border-t border-slate-200 bg-white pb-16 pt-14">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <section className="mb-14">
          <h2 className="text-2xl font-extrabold text-ink">{stepsHeading}</h2>
          <ol className="mt-5 grid gap-4 sm:grid-cols-3">
            {steps.map(([h, p], i) => (
              <li key={h} className="rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-6">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sun font-display font-extrabold text-ink">{i + 1}</span>
                <h3 className="mt-3 text-lg font-bold text-ink">{h}</h3>
                <p className="mt-1 text-sm leading-relaxed text-ink-muted">{p}</p>
              </li>
            ))}
          </ol>
        </section>

        {sections.map((s) => (
          <section key={s.heading} className="mb-14">
            <h2 className="text-2xl font-extrabold text-ink">{s.heading}</h2>
            <div className="mt-4 max-w-3xl space-y-4">
              {s.paragraphs?.map((p) => (
                <p key={p} className="leading-relaxed text-ink-soft">{p}</p>
              ))}
              {s.items && (
                <dl className="space-y-4">
                  {s.items.map(([term, text]) => (
                    <div key={term}>
                      <dt className="font-bold text-ink">{term}</dt>
                      <dd className="mt-1 leading-relaxed text-ink-soft">{text}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </section>
        ))}

        <section className="mb-14">
          <h2 className="text-2xl font-extrabold text-ink">Frequently asked questions</h2>
          <div className="mt-5 divide-y divide-slate-100 rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white">
            {faqs.map((f) => (
              <div key={f.q} className="p-6">
                <h3 className="text-lg font-bold text-ink">{f.q}</h3>
                <p className="mt-2 leading-relaxed text-ink-soft">{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-ink">Related tools and guides</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full border-[1.5px] border-[#ECEBF8] bg-white px-4 py-2 text-sm font-bold text-ink-soft transition hover:border-brand-600 hover:text-brand-600"
              >
                {l.label}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
