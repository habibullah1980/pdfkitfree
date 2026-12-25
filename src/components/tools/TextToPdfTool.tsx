'use client';

import React, { useRef, useState } from 'react';
import { Download, FileUp, Loader2 } from 'lucide-react';
import { baseName, formatBytes } from '@/lib/image-decode';
import { downloadBlob } from '@/lib/image-save';
import { missingMessage, type FlowResult, type FontFamily, type Paper } from '@/lib/pdf-flow';
import { MAX_TEXT_CHARS, decodeText, textToPdf } from '@/lib/text-to-pdf';
import { PdfPreview } from '@/components/tools/PdfPreview';
import { Notice, card, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const EXAMPLE = `# Weekly report

A short summary with **bold**, *italic* and a [link](https://www.pdfkitfree.online).

## Tasks

- [x] Send the invoice
- [ ] Call the supplier

| Item  | Amount |
|-------|-------:|
| Paper |  12.50 |
| Ink   |  34.00 |
`;

const KINDS = {
  text: {
    input: 'Your text',
    placeholder: 'Type or paste your text here, or open a .txt file.',
    open: 'Open a text file',
    accept: '.txt,.text,.log,.csv,.srt,.ini,text/plain',
    fileName: 'text',
  },
  markdown: {
    input: 'Your Markdown',
    placeholder: '# Title\n\nPaste your Markdown here, or open a .md file.',
    open: 'Open a Markdown file',
    accept: '.md,.markdown,.mdown,.txt,text/markdown,text/plain',
    fileName: 'document',
  },
};

/** Turns plain text or Markdown into a PDF with selectable text. */
export function TextToPdfTool({ kind }: { kind: 'text' | 'markdown' }) {
  const k = KINDS[kind];
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [name, setName] = useState(k.fileName);
  const [family, setFamily] = useState<FontFamily>('sans');
  const [size, setSize] = useState(11);
  const [paper, setPaper] = useState<Paper>('a4');
  const [margin, setMargin] = useState(56);
  const [pageNumbers, setPageNumbers] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FlowResult | null>(null);
  const [drag, setDrag] = useState(false);

  /** A result belongs to the text and settings it was made with. */
  const change = (apply: () => void) => {
    apply();
    setResult(null);
    setError(null);
  };

  const open = async (f: File | undefined) => {
    if (inputRef.current) inputRef.current.value = '';
    if (!f) return;
    try {
      if (f.size > MAX_TEXT_CHARS * 4) throw new Error('This file is too large. Split it into parts of up to 1 million characters.');
      const content = decodeText(new Uint8Array(await f.arrayBuffer()));
      change(() => {
        setText(content);
        setName(baseName(f.name));
      });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const make = async () => {
    setBusy(true);
    setError(null);
    setResult(null);
    await new Promise((r) => setTimeout(r)); // Lets the button show that it is working.
    try {
      const options = { paper, family, size, margin, pageNumbers };
      const { markdownToPdf } = kind === 'markdown' ? await import('@/lib/markdown-to-pdf') : { markdownToPdf: null };
      setResult(markdownToPdf ? await markdownToPdf(text, options) : await textToPdf(text, options));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const warning = result && missingMessage(result.missing);

  return (
    <div className={card}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label htmlFor="tp-text" className="text-sm font-bold text-ink">{k.input}</label>
        <div className="flex flex-wrap gap-2">
          {kind === 'markdown' && !text && (
            <button type="button" onClick={() => change(() => setText(EXAMPLE))} className={secondaryButton}>See an example</button>
          )}
          <button type="button" onClick={() => inputRef.current?.click()} className={secondaryButton}>
            <FileUp className="h-4 w-4" aria-hidden="true" /> {k.open}
          </button>
          <input ref={inputRef} type="file" accept={k.accept} className="sr-only" tabIndex={-1} aria-label={k.open} onChange={(e) => void open(e.target.files?.[0])} />
        </div>
      </div>
      <textarea
        id="tp-text"
        value={text}
        spellCheck={false}
        placeholder={k.placeholder}
        onChange={(e) => change(() => setText(e.target.value))}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('Files')) return;
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setDrag(false);
          void open(e.dataTransfer.files[0]);
        }}
        className={`${field} mt-2 h-72 resize-y text-[15px] leading-relaxed ${kind === 'markdown' ? 'font-mono' : ''} ${drag ? 'border-brand-600' : ''}`}
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="tp-font" className={label}>Letters</label>
          <select id="tp-font" className={field} value={family} onChange={(e) => change(() => setFamily(e.target.value as FontFamily))}>
            <option value="sans">Clean (Noto Sans)</option>
            <option value="serif">Book (Noto Serif)</option>
            <option value="mono">Typewriter (Noto Mono)</option>
          </select>
        </div>
        <div>
          <label htmlFor="tp-size" className={label}>Text size</label>
          <select id="tp-size" className={field} value={size} onChange={(e) => change(() => setSize(Number(e.target.value)))}>
            {[8, 9, 10, 11, 12, 14, 16, 18].map((s) => <option key={s} value={s}>{s} pt</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="tp-paper" className={label}>Paper</label>
          <select id="tp-paper" className={field} value={paper} onChange={(e) => change(() => setPaper(e.target.value as Paper))}>
            <option value="a4">A4</option>
            <option value="letter">US Letter</option>
          </select>
        </div>
        <div>
          <label htmlFor="tp-margin" className={label}>Margins</label>
          <select id="tp-margin" className={field} value={margin} onChange={(e) => change(() => setMargin(Number(e.target.value)))}>
            <option value={36}>Narrow (1.3 cm)</option>
            <option value={56}>Normal (2 cm)</option>
            <option value={72}>Wide (2.5 cm)</option>
          </select>
        </div>
      </div>
      <label className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-3 font-semibold text-ink">
        <input type="checkbox" checked={pageNumbers} onChange={(e) => change(() => setPageNumbers(e.target.checked))} className="h-5 w-5 accent-brand-600" /> Add page numbers
      </label>

      {error && <Notice>{error}</Notice>}
      {warning && <Notice warning>{warning}</Notice>}

      <div className="mt-5 flex flex-wrap items-center gap-3">
        {!result ? (
          <button type="button" disabled={busy || !text.trim()} onClick={() => void make()} className={primaryButton}>
            {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />} {busy ? 'Making the PDF…' : 'Make PDF'}
          </button>
        ) : (
          <button type="button" onClick={() => downloadBlob(new Blob([result.bytes as BlobPart], { type: 'application/pdf' }), `${name}.pdf`)} className={primaryButton}>
            <Download className="h-5 w-5" aria-hidden="true" /> Download PDF
          </button>
        )}
        <p className="font-semibold text-ink-soft" role="status">
          {result && `${result.pages} ${result.pages === 1 ? 'page' : 'pages'}, ${formatBytes(result.bytes.length)}`}
        </p>
      </div>

      {result && (
        <section aria-label="Preview" className="mx-auto mt-6 max-w-2xl rounded-2xl bg-slate-50 p-4">
          <PdfPreview bytes={result.bytes} />
        </section>
      )}
    </div>
  );
}
