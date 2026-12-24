'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, FileText, Loader2, RotateCcw, Table, TriangleAlert, Upload } from 'lucide-react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { formatPageRanges, parsePageRanges } from '@/lib/page-ranges';
import type { PositionedText } from '@/lib/pdf-export-formats';
import { openPdfDocument } from '@/lib/pdfjs-client';

type Output = 'xlsx' | 'csv';
type Layout = 'per-page' | 'one-sheet';

interface Result {
  url: string;
  name: string;
  rowCount: number;
  /** First rows of the first page with text. */
  preview: string[][];
  /** Pages that hold no text, only pictures or nothing. */
  emptyPages: number[];
}

const PREVIEW_ROWS = 15;
const field =
  'w-full rounded-xl border-[1.5px] border-[#D9D7F2] bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-brand-600';

/** These bring in pdf-lib, so they are loaded when a file is chosen and not with the page. */
const loadLibs = () => Promise.all([import('@/lib/pdf-export-formats'), import('@/lib/pdf-tables')]);

async function readPageText(doc: PDFDocumentProxy, pageNumber: number): Promise<PositionedText[]> {
  const page = await doc.getPage(pageNumber);
  // The viewport turns rotated pages the right way up; its y axis points down.
  const [a, b, c, d, e, f] = page.getViewport({ scale: 1 }).transform as number[];
  const { items } = await page.getTextContent();
  const runs: PositionedText[] = [];
  for (const item of items) {
    if (!('str' in item)) continue;
    const [, , , , x, y] = item.transform as number[];
    runs.push({ str: item.str, x: a * x + c * y + e, y: -(b * x + d * y + f), width: item.width, height: item.height || 10 });
  }
  page.cleanup();
  return runs;
}

export function PdfToExcelTool() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  const [range, setRange] = useState('');
  const [output, setOutput] = useState<Output>('xlsx');
  const [layout, setLayout] = useState<Layout>('per-page');
  const [numbers, setNumbers] = useState(true);
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  useEffect(() => () => void doc?.destroy(), [doc]);
  useEffect(() => () => {
    if (result) URL.revokeObjectURL(result.url);
  }, [result]);

  const clear = () => {
    setError(null);
    setScanned(false);
    setResult(null);
  };

  const open = async (f: File | undefined) => {
    if (!f) return;
    clear();
    setProgress('Opening your PDF…');
    try {
      const { validatePdfFileSelection } = await import('@/lib/pdf-phase1');
      const problem = validatePdfFileSelection(f);
      if (problem) return setError(problem);
      const next = await openPdfDocument(await f.arrayBuffer());
      setDoc(next);
      setFile(f);
      setRange('');
    } catch (e) {
      setError(
        (e as Error).name === 'PasswordException'
          ? 'This PDF needs a password. Remove it with Unlock PDF first, then convert the unlocked copy.'
          : 'This PDF could not be opened. It may be damaged.'
      );
    } finally {
      setProgress(null);
    }
  };

  const reset = () => {
    clear();
    setDoc(null);
    setFile(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const convert = async () => {
    if (!doc || !file) return;
    clear();
    const picked = range.trim() ? parsePageRanges(range, doc.numPages) : null;
    if (picked?.error) return setError(picked.error);
    const pages = picked?.pages?.length ? picked.pages : Array.from({ length: doc.numPages }, (_, i) => i + 1);

    setProgress('Reading your PDF…');
    try {
      const [{ rowsToCsv, sheetsToXlsxBuffer }, { detectDecimalStyle, pageToTableRows, parseAmount }] = await loadLibs();
      const read: { page: number; rows: string[][] }[] = [];
      for (const page of pages) {
        setProgress(`Reading page ${page} of ${doc.numPages}…`);
        read.push({ page, rows: pageToTableRows(await readPageText(doc, page)) });
      }
      const filled = read.filter((p) => p.rows.length > 0);
      if (filled.length === 0) {
        setScanned(true);
        return;
      }

      setProgress('Writing the file…');
      const joined = filled.length === 1 ? filled[0].rows : filled.flatMap((p) => [[`Page ${p.page}`], ...p.rows]);
      const base = file.name.replace(/\.pdf$/i, '') || 'document';
      let blob: Blob;
      if (output === 'csv') {
        blob = new Blob([rowsToCsv(joined)], { type: 'text/csv;charset=utf-8' });
      } else {
        const style = detectDecimalStyle(joined);
        const sheets =
          layout === 'per-page' ? filled.map((p) => ({ name: `Page ${p.page}`, rows: p.rows })) : [{ name: base, rows: joined }];
        const bytes = await sheetsToXlsxBuffer(sheets, numbers ? (raw) => parseAmount(raw, style) : undefined);
        blob = new Blob([bytes as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      }
      setResult({
        url: URL.createObjectURL(blob),
        name: `${base}.${output}`,
        rowCount: filled.reduce((sum, p) => sum + p.rows.length, 0),
        preview: filled[0].rows.slice(0, PREVIEW_ROWS),
        emptyPages: read.filter((p) => p.rows.length === 0).map((p) => p.page),
      });
    } catch (e) {
      setError(`The PDF could not be converted. ${(e as Error).message}`);
    } finally {
      setProgress(null);
    }
  };

  /** A finished file no longer matches once a setting changes. */
  const change = (apply: () => void) => {
    apply();
    clear();
  };

  const columns = result ? Math.max(...result.preview.map((r) => r.length)) : 0;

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
            <Table className="h-7 w-7 text-brand-600" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">Choose a PDF with tables</h2>
          <p className="mt-1 max-w-md text-sm text-ink-muted">
            Works on PDFs with real text, such as statements and reports. Scans need OCR first. Your file stays on your device.
          </p>
          <button
            type="button"
            disabled={progress !== null}
            onClick={() => inputRef.current?.click()}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            {progress ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Upload className="h-5 w-5" aria-hidden="true" />}
            Select PDF File
          </button>
        </div>
      )}

      {file && doc && (
        <>
          <div className="flex items-center gap-3">
            <FileText className="h-6 w-6 flex-none text-brand-600" aria-hidden="true" />
            <div className="min-w-0">
              <p className="truncate font-bold text-ink">{file.name}</p>
              <p className="text-sm text-ink-muted">{doc.numPages === 1 ? '1 page' : `${doc.numPages} pages`}</p>
            </div>
          </div>

          <fieldset disabled={progress !== null} className="mt-5 grid gap-4 disabled:opacity-60 sm:grid-cols-3">
            <div>
              <label htmlFor="px-out" className="mb-1.5 block text-sm font-bold text-ink">File type</label>
              <select id="px-out" className={field} value={output} onChange={(e) => change(() => setOutput(e.target.value as Output))}>
                <option value="xlsx">Excel (.xlsx)</option>
                <option value="csv">CSV (.csv)</option>
              </select>
            </div>
            <div>
              <label htmlFor="px-range" className="mb-1.5 block text-sm font-bold text-ink">Pages</label>
              <input
                id="px-range"
                className={field}
                placeholder="All, or for example 2-4, 7"
                value={range}
                onChange={(e) => change(() => setRange(e.target.value))}
              />
            </div>
            {output === 'xlsx' && (
              <div>
                <label htmlFor="px-layout" className="mb-1.5 block text-sm font-bold text-ink">Sheets</label>
                <select id="px-layout" className={field} value={layout} onChange={(e) => change(() => setLayout(e.target.value as Layout))}>
                  <option value="per-page">One sheet per page</option>
                  <option value="one-sheet">Everything in one sheet</option>
                </select>
              </div>
            )}
            {output === 'xlsx' && (
              <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-soft sm:col-span-3">
                <input type="checkbox" checked={numbers} onChange={(e) => change(() => setNumbers(e.target.checked))} className="mt-0.5 h-4 w-4 accent-brand-600" />
                <span>Turn amounts such as 1,250.00 or $45.20 into numbers, so you can add them up</span>
              </label>
            )}
          </fieldset>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              disabled={progress !== null}
              onClick={() => void convert()}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
            >
              {progress !== null && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
              Convert to {output === 'xlsx' ? 'Excel' : 'CSV'}
            </button>
            <button
              type="button"
              disabled={progress !== null}
              onClick={reset}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-5 font-bold text-ink transition hover:border-brand-600 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Another PDF
            </button>
          </div>
        </>
      )}

      <p role="status" className={progress ? 'mt-4 font-semibold text-ink-soft' : 'sr-only'}>
        {progress ?? (result ? 'Your file is ready.' : '')}
      </p>

      {error && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-800" role="alert">
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
          <p className="font-bold">{error}</p>
        </div>
      )}

      {scanned && (
        <div className="mt-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900" role="alert">
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">There is no text to convert on these pages.</p>
            <p className="mt-1 text-sm">
              The PDF is probably a scan, which is a picture of a page. Run{' '}
              <Link href="/tools/ocr-pdf" className="font-bold underline">OCR PDF</Link> on it, then convert the searchable copy here and check the numbers.
            </p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-teal-50 p-4">
            <p className="font-bold text-teal-900">
              {result.rowCount === 1 ? '1 row' : `${result.rowCount} rows`} ready. Compare a few amounts with your PDF before you use them.
            </p>
            <a
              href={result.url}
              download={result.name}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700"
            >
              <Download className="h-5 w-5" aria-hidden="true" /> Download {output === 'xlsx' ? 'Excel' : 'CSV'} file
            </a>
          </div>
          {result.emptyPages.length > 0 && (
            <p className="mt-3 text-sm font-semibold text-amber-800">
              No text found on {result.emptyPages.length === 1 ? 'page' : 'pages'} {formatPageRanges(result.emptyPages)}, so nothing was taken from there. If that is a scan,{' '}
              <Link href="/tools/ocr-pdf" className="underline">run OCR first</Link>.
            </p>
          )}
          <h3 className="mt-5 text-sm font-bold text-ink">First rows</h3>
          <div className="mt-2 overflow-x-auto rounded-2xl border-[1.5px] border-[#ECEBF8]" tabIndex={0} role="region" aria-label="Preview of the first rows">
            <table className="min-w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100">
                {result.preview.map((row, r) => (
                  <tr key={r}>
                    {row.length === 1 && columns > 1 ? (
                      <td colSpan={columns} className="px-3 py-2 text-ink-soft">{row[0]}</td>
                    ) : (
                      Array.from({ length: columns }, (_, c) => (
                        <td key={c} className="whitespace-nowrap px-3 py-2 text-ink">{row[c] ?? ''}</td>
                      ))
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
