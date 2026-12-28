import Link from 'next/link';
import type { ToolGuideSection } from '@/lib/m1a-guides';

/** One advice section on a tool page: text, an optional reference table, and links. */
export function ToolGuide({ section }: { section: ToolGuideSection }) {
  const { heading, paragraphs, table, links } = section;
  const mono = 'whitespace-pre-wrap break-words font-mono text-[13px]';

  return (
    <section className="mt-12">
      <h2 className="font-display text-xl font-bold text-ink">{heading}</h2>
      <div className="mt-3 max-w-3xl space-y-3">
        {paragraphs.map((p) => (
          <p key={p} className="leading-relaxed text-ink-muted">{p}</p>
        ))}
      </div>
      {table && (
        <div className="mt-4 max-w-3xl overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
          <table className="w-full table-fixed text-left text-sm">
            <thead className="bg-slate-50 dark:bg-white/5">
              <tr>
                {table.head.map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 font-bold text-ink">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.rows.map(([a, b]) => (
                <tr key={a} className="border-t border-slate-100 align-top dark:border-white/10">
                  <td className={`px-4 py-2.5 text-ink ${table.code ? mono : 'break-words font-semibold'}`}>{a}</td>
                  <td className={`px-4 py-2.5 text-ink-muted ${table.code === 'both' ? mono : 'break-words'}`}>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {links && (
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="font-bold text-brand-600 hover:underline">{l.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
