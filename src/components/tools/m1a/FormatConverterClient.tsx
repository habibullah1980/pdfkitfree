'use client';

import React, { useState } from 'react';
import { convertDataFormat, type DataFormat } from '@/lib/m1a/format-converter';

export function FormatConverterClient() {
  const [from, setFrom] = useState<DataFormat>('json');
  const [to, setTo] = useState<DataFormat>('yaml');
  const [input, setInput] = useState('{\n  "service": "pdfkitfree",\n  "clientSide": true\n}');
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleConvert = () => {
    setError(null);
    try {
      setOutput(convertDataFormat(input, from, to));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Conversion failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs font-bold text-ink">
          From:
          <select value={from} onChange={(e) => setFrom(e.target.value as DataFormat)} className="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs">
            <option value="json">JSON</option>
            <option value="yaml">YAML</option>
            <option value="xml">XML</option>
          </select>
        </label>
        <label className="text-xs font-bold text-ink">
          To:
          <select value={to} onChange={(e) => setTo(e.target.value as DataFormat)} className="ml-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs">
            <option value="json">JSON</option>
            <option value="yaml">YAML</option>
            <option value="xml">XML</option>
          </select>
        </label>
        <button type="button" onClick={handleConvert} className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Convert
        </button>
        <span className="ml-auto text-xs text-ink-muted">Limit: 10 MB &bull; XXE disabled</span>
      </div>
      {error && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={14} aria-label="Source format input" className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600" />
        <textarea value={output} readOnly rows={14} aria-label="Converted format output" className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none" />
      </div>
    </div>
  );
}
