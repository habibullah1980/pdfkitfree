'use client';

import React, { useState } from 'react';
import { formatJsonText } from '@/lib/m1a/json';

export function JsonToolkitClient() {
  const [input, setInput] = useState('{\n  "z": 1,\n  "a": "hello"\n}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const run = (opts: { indent?: number; minify?: boolean; sortKeys?: boolean }) => {
    setError(null);
    try {
      setOutput(formatJsonText(input, opts));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invalid JSON');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => run({ indent: 2 })} className="rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Format (2 Spaces)
        </button>
        <button type="button" onClick={() => run({ indent: 2, sortKeys: true })} className="rounded-full bg-slate-800 px-4 py-2 text-xs font-bold text-white hover:bg-slate-900">
          Format &amp; Sort Keys
        </button>
        <button type="button" onClick={() => run({ minify: true })} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-ink hover:bg-slate-50">
          Minify
        </button>
        <span className="ml-auto self-center text-xs text-ink-muted">Limit: 25 MB UTF-8</span>
      </div>
      {error && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={14}
          aria-label="JSON input"
          placeholder="Paste JSON here..."
          className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600"
        />
        <textarea
          value={output}
          readOnly
          rows={14}
          aria-label="Formatted JSON output"
          placeholder="Formatted output..."
          className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none"
        />
      </div>
    </div>
  );
}
