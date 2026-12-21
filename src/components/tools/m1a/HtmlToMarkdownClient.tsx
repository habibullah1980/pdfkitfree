'use client';

import React, { useState } from 'react';
import { convertHtmlToMarkdown } from '@/lib/m1a/html-to-markdown';

export function HtmlToMarkdownClient() {
  const [html, setHtml] = useState('<h1>Title</h1><p>Hello <strong>world</strong>!</p><ul><li>Item 1</li><li>Item 2</li></ul>');
  const [md, setMd] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleConvert = () => {
    setError(null);
    try {
      setMd(convertHtmlToMarkdown(html));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Conversion failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <button type="button" onClick={handleConvert} className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Convert HTML to Markdown
        </button>
        <span className="ml-auto text-xs text-ink-muted">Limit: 5 MB &bull; GFM tables &amp; lists</span>
      </div>
      {error && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <textarea value={html} onChange={(e) => setHtml(e.target.value)} rows={14} aria-label="HTML input" className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600" />
        <textarea value={md} readOnly rows={14} aria-label="Markdown output" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none" />
      </div>
    </div>
  );
}
