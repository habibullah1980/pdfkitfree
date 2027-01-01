'use client';

import React, { useState } from 'react';
import { Check, Copy, Download, Loader2, TriangleAlert } from 'lucide-react';
import type { PaperSize } from '@/lib/nda-files';

interface Props {
  text: string;
  /** File name without an ending, for example "mutual-nda-template". */
  fileName: string;
}

/** Download and copy buttons for a template. The files are made in the browser. */
export function NdaTemplateActions({ text, fileName }: Props) {
  const [paper, setPaper] = useState<PaperSize>('a4');
  const [busy, setBusy] = useState<'docx' | 'pdf' | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const download = async (type: 'docx' | 'pdf') => {
    setBusy(type);
    setError(null);
    try {
      const { agreementToDocx, agreementToPdf } = await import('@/lib/nda-files');
      const blob =
        type === 'docx'
          ? await agreementToDocx(text, paper)
          : new Blob([(await agreementToPdf(text, paper)) as BlobPart], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${fileName}.${type}`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setError('The file could not be made. Reload the page and try again, or copy the text.');
    } finally {
      setBusy(null);
    }
  };

  const copy = async () => {
    setError(null);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Your browser blocked copying. Select the text below and copy it by hand.');
    }
  };

  const secondary =
    'inline-flex min-h-[48px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] bg-white px-5 font-bold text-ink transition hover:border-brand-600 disabled:opacity-50';

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => void download('docx')}
          disabled={busy !== null}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          {busy === 'docx' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />} Download Word
        </button>
        <button type="button" onClick={() => void download('pdf')} disabled={busy !== null} className={secondary}>
          {busy === 'pdf' ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />} Download PDF
        </button>
        <button type="button" onClick={() => void copy()} className={secondary}>
          {copied ? <Check className="h-5 w-5 text-teal-600" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy text'}
        </button>
        <span className="sr-only" role="status">{copied ? 'Copied' : ''}</span>
        <label className="inline-flex items-center gap-2 text-sm font-bold text-ink">
          Paper
          <select
            value={paper}
            onChange={(e) => setPaper(e.target.value as PaperSize)}
            className="min-h-[48px] rounded-xl border-[1.5px] border-[#D9D7F2] bg-white px-3 text-ink outline-none transition focus:border-brand-600"
          >
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </label>
      </div>
      {error && (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-red-50 p-4 font-bold text-red-800" role="alert">
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}
