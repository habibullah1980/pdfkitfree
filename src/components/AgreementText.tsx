import React from 'react';
import { lineStyles, type LineStyle } from '@/lib/nda-templates';

const LINE_CLASS: Record<Exclude<LineStyle, 'blank' | 'title'>, string> = {
  heading: 'mt-6 font-bold text-ink',
  party: 'mt-4 font-bold text-ink',
  text: 'mt-2 text-ink-soft',
};

/** The full wording of a template, shown on its page. */
export function AgreementText({ name, text }: { name: string; text: string }) {
  return (
    <article aria-label={`${name} text`} className="min-w-0 break-words rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-6 leading-relaxed shadow-sm sm:p-10">
      {lineStyles(text).map((line, i) => {
        if (line.style === 'blank') return null;
        if (line.style === 'title') return <h2 key={i} className="text-center text-xl font-extrabold text-ink">{line.text}</h2>;
        const Tag = line.style === 'heading' ? 'h3' : 'p';
        return <Tag key={i} className={LINE_CLASS[line.style]}>{line.text}</Tag>;
      })}
    </article>
  );
}
