'use client';

import React, { useState } from 'react';
import { markdownToDocxBytes } from '@/lib/m1a-utils';

export function MarkdownToWordClient() {
  const [md, setMd] = useState('# Project Brief\n\n## Summary\n\n- Client-side conversion\n- Clean Word `.docx` output\n');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setError(null);
    setBusy(true);
    try {
      const bytes = await markdownToDocxBytes(md);
      const blob = new Blob([new Uint8Array(bytes)], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'document.docx';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'DOCX export failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={handleExport} disabled={busy} className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50">
          {busy ? 'Building .docx...' : 'Download Word (.docx)'}
        </button>
        <span className="ml-auto text-xs text-ink-muted">Limit: 5 MB &bull; Standard Markdown headings, lists &amp; code</span>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <textarea
        value={md}
        onChange={(e) => setMd(e.target.value)}
        rows={14}
        aria-label="Markdown input"
        className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600"
      />
    </div>
  );
}
