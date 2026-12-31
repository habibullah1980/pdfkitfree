import React from 'react';

export interface CompareTableData {
  /** First cell is the empty corner above the row names. */
  head: string[];
  rows: string[][];
}

/** Side-by-side comparison. On a narrow phone it scrolls inside its own box. */
export function CompareTable({ head, rows, label }: CompareTableData & { label: string }) {
  return (
    <div tabIndex={0} role="region" aria-label={label} className="overflow-x-auto rounded-2xl border-[1.5px] border-[#ECEBF8] bg-white">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            {head.map((h, i) => (
              <th key={h || i} scope="col" className="p-4 font-bold text-ink">
                {h || <span className="sr-only">Feature</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row" className="p-4 align-top font-bold text-ink">{name}</th>
              {cells.map((c, i) => (
                <td key={i} className="p-4 align-top leading-relaxed text-ink-soft">{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
