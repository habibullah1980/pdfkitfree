'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Download, FileText, Hash, Loader2, RotateCcw, TriangleAlert, Upload } from 'lucide-react';
import { PDF_LIB_LOAD_ERROR } from '@/lib/load-pdf-lib';
import { openPdfDocument } from '@/lib/pdfjs-client';
import type { PageNumberFormat, PageNumberOptions, PageNumberPosition } from '@/lib/page-numbers';

const POSITIONS: { id: PageNumberPosition; label: string }[] = [
  { id: 'top-left', label: 'Top left' },
  { id: 'top-center', label: 'Top centre' },
  { id: 'top-right', label: 'Top right' },
  { id: 'bottom-left', label: 'Bottom left' },
  { id: 'bottom-center', label: 'Bottom centre' },
  { id: 'bottom-right', label: 'Bottom right' },
];
const FORMATS: { id: PageNumberFormat; label: string }[] = [
  { id: 'n', label: '1, 2, 3' },
  { id: 'page-n', label: 'Page 1' },
  { id: 'n-of-total', label: '1 of 10' },
  { id: 'page-n-of-total', label: 'Page 1 of 10' },
  { id: 'dashes', label: '- 1 -' },
  { id: 'roman', label: 'i, ii, iii' },
];
const MARGINS = [
  { value: 18, label: 'Close to the edge' },
  { value: 30, label: 'Normal' },
  { value: 48, label: 'Further in' },
];
const PREVIEW_WIDTH = 320;
const field =
  'w-full rounded-xl border-[1.5px] border-[#D9D7F2] bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-brand-600';

/** pdf-lib comes with this module, so it is loaded when a file is chosen and not with the page. */
async function loadNumbering() {
  try {
    return await import('@/lib/page-numbers');
  } catch {
    throw new Error(PDF_LIB_LOAD_ERROR);
  }
}

export function AddPageNumbersTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [position, setPosition] = useState<PageNumberPosition>('bottom-center');
  const [format, setFormat] = useState<PageNumberFormat>('n');
  const [startNumber, setStartNumber] = useState('1');
  const [firstPage, setFirstPage] = useState('1');
  const [fontSize, setFontSize] = useState(11);
  const [margin, setMargin] = useState(30);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [numbered, setNumbered] = useState<{ bytes: Uint8Array; url: string } | null>(null);

  useEffect(() => () => {
    if (numbered) URL.revokeObjectURL(numbered.url);
  }, [numbered]);

  // The file is numbered again shortly after each change, so the preview is the real result.
  useEffect(() => {
    if (!file) return;
    let stale = false;
    setBusy(true);
    const timer = setTimeout(async () => {
      try {
        const { addPageNumbers } = await loadNumbering();
        const opts: PageNumberOptions = {
          position,
          format,
          startNumber: startNumber === '' ? NaN : Number(startNumber),
          firstPage: Number(firstPage),
          fontSize,
          margin,
        };
        const bytes = await addPageNumbers(await file.arrayBuffer(), opts);
        if (stale) return;
        setNumbered({ bytes, url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' })) });
        setError(null);
      } catch (e) {
        if (stale) return;
        setNumbered(null);
        setError((e as Error).message || 'The page numbers could not be added.');
      } finally {
        if (!stale) setBusy(false);
      }
    }, 300);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [file, position, format, startNumber, firstPage, fontSize, margin]);

  // Shows the first numbered page.
  useEffect(() => {
    if (!numbered) return;
    let stale = false;
    let doc: PDFDocumentProxy | null = null;
    (async () => {
      try {
        doc = await openPdfDocument(numbered.bytes);
        if (stale) return;
        const page = await doc.getPage(Math.min(doc.numPages, Math.max(1, Number(firstPage) || 1)));
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        const viewport = page.getViewport({ scale: (PREVIEW_WIDTH * ratio) / page.getViewport({ scale: 1 }).width });
        // Drawn off screen first, so quick changes never share one canvas.
        const buffer = document.createElement('canvas');
        buffer.width = Math.round(viewport.width);
        buffer.height = Math.round(viewport.height);
        const ctx = buffer.getContext('2d');
        if (!ctx) return;
        await page.render({ canvasContext: ctx, viewport }).promise;
        const canvas = canvasRef.current;
        if (stale || !canvas) return;
        canvas.width = buffer.width;
        canvas.height = buffer.height;
        canvas.getContext('2d')?.drawImage(buffer, 0, 0);
      } catch {
        // The preview is a help only; the download still works without it.
      } finally {
        void doc?.destroy();
      }
    })();
    return () => {
      stale = true;
    };
    // firstPage is part of `numbered`: a change there makes a new file first.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numbered]);

  const open = async (f: File | undefined) => {
    if (!f) return;
    setError(null);
    setNumbered(null);
    try {
      const { readPdfPageCount } = await loadNumbering();
      const count = await readPdfPageCount(f);
      setPageCount(count);
      setFirstPage('1');
      setFile(f);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const reset = () => {
    setFile(null);
    setNumbered(null);
    setError(null);
    setBusy(false);
    if (inputRef.current) inputRef.current.value = '';
  };

  const digits = (v: string) => v.replace(/\D/g, '').slice(0, 5);

  return (
    <div className="rounded-[28px] border-[1.5px] border-[#ECEBF8] bg-white p-5 shadow-sm sm:p-8">
      <input ref={inputRef} type="file" accept=".pdf,application/pdf" className="sr-only" tabIndex={-1} onChange={(e) => void open(e.target.files?.[0])} aria-label="Choose a PDF" />

      {!file && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void open(e.dataTransfer.files?.[0]);
          }}
          className="flex flex-col items-center rounded-3xl border-2 border-dashed border-[#D9D7F2] px-6 py-14 text-center"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#ECEBF8] bg-white shadow-sm">
            <Hash className="h-7 w-7 text-brand-600" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">Choose a PDF to number</h2>
          <p className="mt-1 text-sm text-ink-muted">You see the result before you download. Your file stays on your device.</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700"
          >
            <Upload className="h-5 w-5" aria-hidden="true" /> Select PDF File
          </button>
        </div>
      )}

      {error && (
        <div className={`flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-800 ${file ? 'mb-5' : 'mt-5'}`} role="alert">
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
          <p className="font-bold">{error}</p>
        </div>
      )}

      {file && (
        <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <FileText className="h-6 w-6 flex-none text-brand-600" aria-hidden="true" />
              <div className="min-w-0">
                <p className="truncate font-bold text-ink">{file.name}</p>
                <p className="text-sm text-ink-muted">{pageCount === 1 ? '1 page' : `${pageCount} pages`}</p>
              </div>
            </div>

            <fieldset className="mt-5">
              <legend className="mb-1.5 text-sm font-bold text-ink">Position</legend>
              <div className="grid grid-cols-3 gap-2">
                {POSITIONS.map((p) => (
                  <label
                    key={p.id}
                    className={`flex min-h-[44px] cursor-pointer items-center justify-center rounded-xl border-[1.5px] px-2 text-center text-sm font-bold transition focus-within:ring-2 focus-within:ring-brand-600 ${position === p.id ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-[#D9D7F2] text-ink-soft hover:border-brand-600'}`}
                  >
                    <input type="radio" name="pn-position" className="sr-only" checked={position === p.id} onChange={() => setPosition(p.id)} />
                    {p.label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="pn-format" className="mb-1.5 block text-sm font-bold text-ink">Style</label>
                <select id="pn-format" className={field} value={format} onChange={(e) => setFormat(e.target.value as PageNumberFormat)}>
                  {FORMATS.map((f) => (
                    <option key={f.id} value={f.id}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pn-start" className="mb-1.5 block text-sm font-bold text-ink">Start with number</label>
                <input id="pn-start" inputMode="numeric" className={field} value={startNumber} onChange={(e) => setStartNumber(digits(e.target.value))} />
              </div>
              <div>
                <label htmlFor="pn-first" className="mb-1.5 block text-sm font-bold text-ink">Begin on page</label>
                <input id="pn-first" inputMode="numeric" className={field} value={firstPage} onChange={(e) => setFirstPage(digits(e.target.value))} aria-describedby="pn-first-hint" />
                <p id="pn-first-hint" className="mt-1 text-sm text-ink-muted">Type 2 to leave the cover without a number.</p>
              </div>
              <div>
                <label htmlFor="pn-margin" className="mb-1.5 block text-sm font-bold text-ink">Distance from the edge</label>
                <select id="pn-margin" className={field} value={margin} onChange={(e) => setMargin(Number(e.target.value))}>
                  {MARGINS.map((m) => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="pn-size" className="mb-1.5 block text-sm font-bold text-ink">Text size: {fontSize}</label>
                <input id="pn-size" type="range" min={8} max={24} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full accent-brand-600" />
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {numbered && !busy ? (
                <a
                  href={numbered.url}
                  download={`${file.name.replace(/\.pdf$/i, '')}-numbered.pdf`}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700"
                >
                  <Download className="h-5 w-5" aria-hidden="true" /> Download numbered PDF
                </a>
              ) : (
                <button type="button" disabled className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white opacity-50">
                  {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />} Download numbered PDF
                </button>
              )}
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-5 font-bold text-ink transition hover:border-brand-600"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Another PDF
              </button>
            </div>
          </div>

          <figure className="mx-auto w-full max-w-[320px]">
            <canvas ref={canvasRef} className={`w-full rounded-xl border-[1.5px] border-[#ECEBF8] bg-slate-50 transition ${busy || !numbered ? 'opacity-50' : ''}`} aria-label="Preview of the first numbered page" role="img" />
            <figcaption className="mt-2 text-center text-sm text-ink-muted">Preview of the first numbered page</figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
