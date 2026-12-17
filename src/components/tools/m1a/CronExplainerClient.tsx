'use client';

import React, { useEffect, useState } from 'react';
import { explainCronExpression } from '@/lib/m1a/cron';

const COMMON_TIMEZONES = ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Karachi', 'Asia/Tokyo'];

export function CronExplainerClient() {
  const [expr, setExpr] = useState('*/15 9-17 * * 1-5');
  const [tz, setTz] = useState('UTC');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
    try {
      const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (localTz) setTz(localTz);
    } catch {
      // keep UTC
    }
  }, []);

  const tzOptions = COMMON_TIMEZONES.includes(tz) ? COMMON_TIMEZONES : [tz, ...COMMON_TIMEZONES];

  let explained: ReturnType<typeof explainCronExpression> | null = null;
  let error: string | null = null;
  if (hydrated) {
    try {
      explained = explainCronExpression(expr, 5, tz);
    } catch (e) {
      error = e instanceof Error ? e.message : 'Invalid cron expression';
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label htmlFor="cron-expr" className="mb-1 block text-xs font-bold text-ink">Cron Expression (5-field or 6-field)</label>
          <input
            id="cron-expr"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-brand-600"
          />
        </div>
        <div>
          <label htmlFor="cron-tz" className="mb-1 block text-xs font-bold text-ink">Timezone</label>
          <select
            id="cron-tz"
            value={tz}
            onChange={(e) => setTz(e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-brand-600"
          >
            {tzOptions.map((z) => (
              <option key={z} value={z}>{z}</option>
            ))}
          </select>
        </div>
      </div>

      <div aria-live="polite">
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>
        ) : explained ? (
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <div className="text-xs font-bold uppercase text-ink-muted">Human-Readable Schedule</div>
              <div className="mt-1 text-base font-bold text-brand-600">{explained.description}</div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-ink-muted">Next 5 Runs ({explained.tz})</div>
              <ul className="mt-1 space-y-1 font-mono text-xs text-ink">
                {explained.nextRuns.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-ink-muted">
            Calculating schedule in browser...
          </div>
        )}
      </div>
    </div>
  );
}
