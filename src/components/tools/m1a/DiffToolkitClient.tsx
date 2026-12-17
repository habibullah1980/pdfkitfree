'use client';

import React, { useState } from 'react';
import { diffLines } from 'diff';
import { assertByteLimit, M1A_LIMITS } from '@/lib/m1a-utils';

export function DiffToolkitClient() {
  const [left, setLeft] = useState('line 1\nline 2\nline 3');
  const [right, setRight] = useState('line 1\nline two\nline 3\nline 4');
  const [error, setError] = useState<string | null>(null);

  let parts: ReturnType<typeof diffLines> = [];
  try {
    assertByteLimit(left, M1A_LIMITS.DIFF_PANE_BYTES, 'Original text');
    assertByteLimit(right, M1A_LIMITS.DIFF_PANE_BYTES, 'Modified text');
    parts = diffLines(left, right);
  } catch (e) {
    if (!error) setError(e instanceof Error ? e.message : 'Diff error');
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs text-ink-muted">
        <span>Side-by-side input &rarr; unified diff output</span>
        <span>Limit: 5 MB per pane</span>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <textarea value={left} onChange={(e) => { setError(null); setLeft(e.target.value); }} rows={10} aria-label="Original text" className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600" />
        <textarea value={right} onChange={(e) => { setError(null); setRight(e.target.value); }} rows={10} aria-label="Modified text" className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600" />
      </div>
      <div className="max-h-80 overflow-auto rounded-2xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs">
        {parts.map((part, idx) => (
          <pre
            key={idx}
            className={`whitespace-pre-wrap px-2 py-0.5 ${
              part.added ? 'bg-emerald-100 text-emerald-900' : part.removed ? 'bg-red-100 text-red-900' : 'text-slate-700'
            }`}
          >
            {part.value}
          </pre>
        ))}
      </div>
    </div>
  );
}
