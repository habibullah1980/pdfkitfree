'use client';

import React, { useState } from 'react';
import { assertByteLimit, M1A_LIMITS } from '@/lib/m1a/limits';

type Lang = 'babel' | 'typescript' | 'html' | 'css' | 'markdown' | 'json';

export function CodeFormatterClient() {
  const [lang, setLang] = useState<Lang>('typescript');
  const [input, setInput] = useState('function hello(name:string){return `Hi ${name}`}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFormat = async () => {
    setError(null);
    setBusy(true);
    try {
      assertByteLimit(input, M1A_LIMITS.CODE_FORMATTER_BYTES, 'Source code');
      const prettier = await import('prettier/standalone');
      const estree = (await import('prettier/plugins/estree')).default;
      const plugins: unknown[] = [estree];
      const parser: string = lang;

      if (lang === 'babel') {
        plugins.push((await import('prettier/plugins/babel')).default);
      } else if (lang === 'typescript') {
        plugins.push((await import('prettier/plugins/typescript')).default);
      } else if (lang === 'html') {
        plugins.push((await import('prettier/plugins/html')).default);
      } else if (lang === 'css') {
        plugins.push((await import('prettier/plugins/postcss')).default);
      } else if (lang === 'markdown') {
        plugins.push((await import('prettier/plugins/markdown')).default);
      } else if (lang === 'json') {
        plugins.push((await import('prettier/plugins/babel')).default);
      }

      const formatted = await prettier.format(input, {
        parser,
        plugins: plugins as never[],
      });
      setOutput(formatted);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Formatting failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select aria-label="Source language" value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-semibold">
          <option value="typescript">TypeScript</option>
          <option value="babel">JavaScript</option>
          <option value="json">JSON</option>
          <option value="html">HTML</option>
          <option value="css">CSS</option>
          <option value="markdown">Markdown</option>
        </select>
        <button type="button" onClick={handleFormat} disabled={busy} className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50">
          {busy ? 'Formatting...' : 'Format Code'}
        </button>
        <span className="ml-auto text-xs text-ink-muted">Limit: 2 MB &bull; Lazy-loaded Prettier</span>
      </div>
      {error && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={14} aria-label="Code input" className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600" />
        <textarea value={output} readOnly rows={14} aria-label="Formatted code output" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none" />
      </div>
    </div>
  );
}
