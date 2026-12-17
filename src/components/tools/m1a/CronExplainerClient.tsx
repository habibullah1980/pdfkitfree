'use client';

import React, { useState } from 'react';
import { explainCronExpression } from '@/lib/m1a-utils';

export function CronExplainerClient() {
  const [expr, setExpr] = useState('*/15 9-17 * * 1-5');

  let explained: ReturnType<typeof explainCronExpression> | null = null;
  let error: string | null = null;
  try {
    explained = explainCronExpression(expr, 5);
  } catch (e) {
    error = e instanceof Error ? e.message : 'Invalid cron expression';
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-bold text-ink">Cron Expression (5-field or 6-field)</label>
        <input
          value={expr}
          onChange={(e) => setExpr(e.target.value)}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-brand-600"
        />
      </div>
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>
      ) : explained && (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <div className="text-xs font-bold uppercase text-ink-muted">Human-Readable Schedule</div>
            <div className="mt-1 text-base font-bold text-brand-600">{explained.description}</div>
          </div>
          <div>
            <div className="text-xs font-bold uppercase text-ink-muted">Next 5 Runs (UTC)</div>
            <ul className="mt-1 space-y-1 font-mono text-xs text-ink">
              {explained.nextRuns.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
