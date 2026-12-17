'use client';

import React, { useState } from 'react';
import { analyzeTextStats } from '@/lib/m1a-utils';

export function TextToolkitClient() {
  const [text, setText] = useState('Beta line\nAlpha line\nBeta line');
  const [error, setError] = useState<string | null>(null);

  let stats = { characters: 0, charactersNoSpaces: 0, words: 0, lines: 0 };
  try {
    stats = analyzeTextStats(text);
  } catch (e) {
    if (!error) setError(e instanceof Error ? e.message : 'Text too large');
  }

  const transform = (fn: (s: string) => string) => {
    setError(null);
    try {
      analyzeTextStats(text);
      setText(fn(text));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Text too large');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={() => transform((s) => s.toUpperCase())} className="rounded-full bg-brand-600 px-3.5 py-1.5 text-xs font-bold text-white">UPPERCASE</button>
        <button type="button" onClick={() => transform((s) => s.toLowerCase())} className="rounded-full bg-slate-800 px-3.5 py-1.5 text-xs font-bold text-white">lowercase</button>
        <button type="button" onClick={() => transform((s) => s.split(/\r?\n/).sort().join('\n'))} className="rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-ink">Sort Lines</button>
        <button type="button" onClick={() => transform((s) => Array.from(new Set(s.split(/\r?\n/))).join('\n'))} className="rounded-full border border-slate-300 px-3.5 py-1.5 text-xs font-bold text-ink">Dedupe Lines</button>
        <span className="ml-auto self-center text-xs text-ink-muted">Limit: 20 MB</span>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-lg font-extrabold text-brand-600">{stats.words}</div><div className="text-xs text-ink-muted">Words</div></div>
        <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-lg font-extrabold text-brand-600">{stats.characters}</div><div className="text-xs text-ink-muted">Characters</div></div>
        <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-lg font-extrabold text-brand-600">{stats.charactersNoSpaces}</div><div className="text-xs text-ink-muted">No Spaces</div></div>
        <div className="rounded-xl bg-slate-50 p-3 text-center"><div className="text-lg font-extrabold text-brand-600">{stats.lines}</div><div className="text-xs text-ink-muted">Lines</div></div>
      </div>
      <textarea value={text} onChange={(e) => { setError(null); setText(e.target.value); }} rows={12} aria-label="Text input" className="w-full rounded-2xl border border-slate-200 p-3 text-sm outline-none focus:border-brand-600" />
    </div>
  );
}
