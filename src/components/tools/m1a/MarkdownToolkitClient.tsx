'use client';

import React, { useState } from 'react';
import { renderSanitizedMarkdownHtml } from '@/lib/m1a-utils';

export function MarkdownToolkitClient() {
  const [md, setMd] = useState('# Hello Markdown\n\nWrite **clean** Markdown with _sanitized_ HTML export.');
  const [error, setError] = useState<string | null>(null);

  let safeHtml = '';
  try {
    safeHtml = renderSanitizedMarkdownHtml(md);
  } catch (e) {
    if (!error) setError(e instanceof Error ? e.message : 'Invalid Markdown');
  }

  const downloadHtml = () => {
    const doc = `<!doctype html><html><head><meta charset="utf-8"><title>Markdown Export</title></head><body>${safeHtml}</body></html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'document.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <button type="button" onClick={downloadHtml} className="rounded-full bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Export Sanitized HTML
        </button>
        <button type="button" onClick={() => window.print()} className="rounded-full border border-slate-300 px-4 py-2 text-xs font-bold text-ink hover:bg-slate-50">
          Print / Save PDF (Browser)
        </button>
        <span className="ml-auto text-xs text-ink-muted">Limit: 5 MB &bull; DOMPurify sanitized</span>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <textarea value={md} onChange={(e) => { setError(null); setMd(e.target.value); }} rows={14} aria-label="Markdown input" className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600 print:hidden" />
        <div
          className="prose prose-sm max-w-none rounded-2xl border border-slate-200 bg-slate-50 p-4"
          dangerouslySetInnerHTML={{ __html: safeHtml }}
        />
      </div>
    </div>
  );
}
