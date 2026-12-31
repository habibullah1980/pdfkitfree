import React from 'react';
import Link from 'next/link';
import type { SizeAdvice } from '@/lib/size-targets';
import { CompareTable } from '@/components/landing/CompareTable';

export interface GuideLinkProps {
  href: string;
  label: string;
}

/** Page-specific advice, written as normal paragraphs. */
export function AdviceSection({ heading, paragraphs, table }: SizeAdvice) {
  return (
    <section className="mb-14">
      <h2 className="text-2xl font-extrabold text-ink">{heading}</h2>
      <div className="mt-4 max-w-3xl space-y-4">
        {paragraphs.map((p) => (
          <p key={p} className="leading-relaxed text-ink-soft">{p}</p>
        ))}
      </div>
      {table && (
        <div className="mt-5">
          <CompareTable {...table} label={heading} />
        </div>
      )}
    </section>
  );
}

export function GuideLink({ href, label }: GuideLinkProps) {
  return (
    <p className="mb-14 text-ink-soft">
      Read the guide:{' '}
      <Link href={href} className="font-bold text-brand-600 hover:underline">
        {label}
      </Link>
    </p>
  );
}
