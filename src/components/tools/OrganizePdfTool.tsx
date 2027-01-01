'use client';

import React, { useState, useRef, useEffect } from 'react';
import { loadPdfLib, pdfErrorMessage } from '@/lib/load-pdf-lib';
import { 
  Upload, 
  Trash2, 
  File, 
  Download, 
  AlertCircle, 
  CheckCircle, 
  Loader2,
  Check,
  ArrowLeft,
  ArrowRight,
  ArrowDownUp,
  RotateCcw
} from 'lucide-react';
import { PdfPageThumb, usePdfPages } from '@/components/tools/PdfPageThumb';
import { formatPageRanges, parsePageRanges } from '@/lib/page-ranges';

interface OrganizePdfToolProps {
  mode: 'remove' | 'extract' | 'organize';
}

const tileButton =
  'flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition hover:bg-slate-100 hover:text-ink disabled:opacity-30';

export function OrganizePdfTool({ mode }: OrganizePdfToolProps) {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<{ id: string; originalIndex: number; selected: boolean }[]>([]);
  const [pageInput, setPageInput] = useState('');
  const [pageInputError, setPageInputError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState<string>('organized.pdf');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const pdfDoc = usePdfPages(file);

  const prevDownloadUrlRef = useRef<string | null>(null);
  useEffect(() => {
    if (prevDownloadUrlRef.current && prevDownloadUrlRef.current !== downloadUrl) {
      URL.revokeObjectURL(prevDownloadUrlRef.current);
    }
    prevDownloadUrlRef.current = downloadUrl;
  }, [downloadUrl]);

  useEffect(() => {
    return () => {
      if (prevDownloadUrlRef.current) {
        URL.revokeObjectURL(prevDownloadUrlRef.current);
      }
    };
  }, []);

  const handleFile = async (selectedFile: File | null) => {
    if (!selectedFile) return;
    setErrorMessage(null);
    setDownloadUrl(null);

    if (!selectedFile.type.includes('pdf') && !selectedFile.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Please upload a valid PDF document.');
      return;
    }

    try {
      const buffer = await selectedFile.arrayBuffer();
      const { PDFDocument } = await loadPdfLib();
      const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const count = doc.getPageCount();
      setFile(selectedFile);
      setPageCount(count);
      setPages(
        Array.from({ length: count }, (_, i) => ({
          id: `p-${i}-${Math.random()}`,
          originalIndex: i,
          selected: mode === 'organize',
        }))
      );
      setPageInput('');
      setPageInputError(null);
    } catch (err: unknown) {
      setErrorMessage(pdfErrorMessage(err, 'Failed to open PDF document.'));
    }
  };

  const togglePageSelection = (index: number) => {
    const next = pages.map((p, idx) => (idx === index ? { ...p, selected: !p.selected } : p));
    setPages(next);
    if (mode === 'extract') {
      setPageInput(formatPageRanges(next.filter((p) => p.selected).map((p) => p.originalIndex + 1)));
      setPageInputError(null);
    }
    setDownloadUrl(null);
    setErrorMessage(null);
  };

  /** Extract mode: the text box and the page tiles always show the same selection. */
  const handlePageInput = (value: string) => {
    setPageInput(value);
    setDownloadUrl(null);
    setErrorMessage(null);
    const result = parsePageRanges(value, pages.length);
    setPageInputError(result.error);
    const wanted = new Set(result.pages ?? []);
    setPages((prev) => prev.map((p) => ({ ...p, selected: wanted.has(p.originalIndex + 1) })));
  };

  /** Organize mode: a new order makes the finished file out of date. */
  const reorder = (next: typeof pages) => {
    setPages(next);
    setDownloadUrl(null);
    setErrorMessage(null);
  };

  const movePage = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= pages.length || toIndex === fromIndex) return;
    const next = [...pages];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    reorder(next);
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  const handleExecute = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const buffer = await file.arrayBuffer();
      const { PDFDocument } = await loadPdfLib();
      const srcDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const newDoc = await PDFDocument.create();

      let targetOriginalIndices: number[] = [];

      if (mode === 'remove') {
        // Keep pages where selected is false (selected = marked for removal)
        targetOriginalIndices = pages.filter((p) => !p.selected).map((p) => p.originalIndex);
      } else if (mode === 'extract') {
        // Keep pages where selected is true
        targetOriginalIndices = pages.filter((p) => p.selected).map((p) => p.originalIndex);
      } else {
        // 'organize': keep all in current reordered sequence
        targetOriginalIndices = pages.map((p) => p.originalIndex);
      }

      if (targetOriginalIndices.length === 0) {
        setErrorMessage('Cannot generate an empty PDF document. Please keep at least 1 page.');
        setIsProcessing(false);
        return;
      }

      const copied = await newDoc.copyPages(srcDoc, targetOriginalIndices);
      copied.forEach((p) => newDoc.addPage(p));

      const bytes = await newDoc.save();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);

      const base = file.name.replace(/\.[^/.]+$/, '');
      if (mode === 'remove') setDownloadName(`${base}-pages-removed.pdf`);
      else if (mode === 'extract') setDownloadName(`${base}-extracted.pdf`);
      else setDownloadName(`${base}-reordered.pdf`);
    } catch (err: unknown) {
      const error = err as Error;
      setErrorMessage(`Processing failed: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="w-full">
      {!file ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
          }}
          className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#CFCBFF] bg-white p-8 sm:p-12 text-center hover:border-brand-600 hover:bg-brand-50 transition"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm border border-brand-100 mb-4">
            <Upload className="h-7 w-7" />
          </div>
          <h3 className="text-xl font-bold text-slate-900">
            {mode === 'remove' && 'Choose a PDF to remove pages from'}
            {mode === 'extract' && 'Choose a PDF to extract pages from'}
            {mode === 'organize' && 'Choose a PDF to reorder and organize'}
          </h3>
          <p className="mt-2 text-sm text-slate-600 max-w-md">
            Click to upload or drag and drop your document.
          </p>
          <div className="mt-6">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition"
            >
              <Upload className="h-4 w-4" />
              <span>Select PDF File</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border-[1.5px] border-[#ECEBF8] bg-white p-6 shadow-lift sm:p-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <div className="flex items-center gap-3">
              <File className="h-6 w-6 text-brand-600" />
              <div>
                <h4 className="text-base font-semibold text-slate-900">{file.name}</h4>
                <p className="text-xs text-slate-500">
                  {pageCount} {pageCount === 1 ? 'page' : 'pages'} •{' '}
                  {mode === 'remove' && 'Click the pages you want to delete'}
                  {mode === 'extract' && 'Type page numbers or click the pages you want'}
                  {mode === 'organize' && 'Drag the pages, or use the arrows, to change the order'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setFile(null);
                setDownloadUrl(null);
              }}
              className="text-xs text-slate-500 hover:text-red-600 flex items-center gap-1"
            >
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          </div>

          {mode === 'extract' && (
            <div className="mb-6">
              <label htmlFor="extract-pages-input" className="block text-sm font-bold text-ink">
                Pages to extract
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <input
                  id="extract-pages-input"
                  type="text"
                  autoComplete="off"
                  value={pageInput}
                  onChange={(e) => handlePageInput(e.target.value)}
                  placeholder="1-3, 7"
                  aria-invalid={Boolean(pageInputError)}
                  aria-describedby="extract-pages-hint"
                  className="min-h-[44px] w-full max-w-sm rounded-lg border border-slate-300 bg-white px-3.5 text-base text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
                />
                <button
                  type="button"
                  onClick={() => handlePageInput(formatPageRanges(pages.map((_, i) => i + 1)))}
                  className="min-h-[44px] px-2 text-sm font-semibold text-brand-600 hover:underline"
                >
                  Select all
                </button>
                <button
                  type="button"
                  onClick={() => handlePageInput('')}
                  className="min-h-[44px] px-2 text-sm font-semibold text-brand-600 hover:underline"
                >
                  Clear
                </button>
              </div>
              <p id="extract-pages-hint" aria-live="polite" className={`mt-2 text-sm ${pageInputError ? 'text-red-600' : 'text-slate-500'}`}>
                {pageInputError ??
                  (selectedCount > 0
                    ? `${selectedCount} of ${pages.length} pages selected`
                    : 'Use commas and dashes, for example 1-3, 7. Or click the pages below.')}
              </p>
            </div>
          )}

          {mode === 'organize' && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => reorder([...pages].reverse())} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-4 text-sm font-bold text-ink transition hover:border-brand-600">
                <ArrowDownUp className="h-4 w-4" aria-hidden="true" /> Reverse order
              </button>
              <button
                type="button"
                onClick={() => reorder(Array.from({ length: pageCount }, (_, i) => ({ id: `p-${i}`, originalIndex: i, selected: true })))}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-4 text-sm font-bold text-ink transition hover:border-brand-600"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Undo all changes
              </button>
              {pages.length < pageCount && (
                <p className="text-sm font-semibold text-ink-muted" role="status">
                  {pageCount - pages.length} {pageCount - pages.length === 1 ? 'page' : 'pages'} deleted
                </p>
              )}
            </div>
          )}

          {/* Page pictures */}
          <ul className="grid max-h-[70vh] grid-cols-2 gap-3 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {pages.map((p, idx) => {
              const number = p.originalIndex + 1;
              if (mode === 'organize') {
                return (
                  <li
                    key={p.id}
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', String(number));
                      setDragged(p.id);
                    }}
                    onDragEnd={() => setDragged(null)}
                    onDragOver={(e) => {
                      if (dragged === null) return;
                      e.preventDefault();
                    }}
                    onDrop={(e) => {
                      if (dragged === null) return;
                      e.preventDefault();
                      movePage(pages.findIndex((x) => x.id === dragged), idx);
                      setDragged(null);
                    }}
                    className={`cursor-grab rounded-xl border-2 bg-white p-2 transition hover:border-brand-300 ${dragged === p.id ? 'border-brand-600 opacity-50' : 'border-transparent'}`}
                  >
                    <PdfPageThumb doc={pdfDoc} pageNumber={number} />
                    <p className="mt-2 text-center text-sm font-bold text-ink">Page {number}</p>
                    <div className="mt-1 flex justify-between">
                      <button type="button" aria-label={`Move page ${number} earlier`} disabled={idx === 0} onClick={() => movePage(idx, idx - 1)} className={tileButton}>
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`Delete page ${number}`} disabled={pages.length === 1} onClick={() => reorder(pages.filter((x) => x.id !== p.id))} className={`${tileButton} hover:text-red-600`}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button type="button" aria-label={`Move page ${number} later`} disabled={idx === pages.length - 1} onClick={() => movePage(idx, idx + 1)} className={tileButton}>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              }
              const removing = mode === 'remove';
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={p.selected}
                    aria-label={`${removing ? 'Delete' : 'Extract'} page ${number}`}
                    onClick={() => togglePageSelection(idx)}
                    className={`block w-full rounded-xl border-2 p-2 transition ${
                      !p.selected
                        ? 'border-transparent bg-white hover:border-brand-300'
                        : removing
                          ? 'border-red-500 bg-red-50'
                          : 'border-brand-600 bg-brand-50'
                    }`}
                  >
                    <span className={removing && p.selected ? 'block opacity-40' : 'block'}>
                      <PdfPageThumb doc={pdfDoc} pageNumber={number} />
                    </span>
                    <span className="mt-2 block text-sm font-bold text-ink">Page {number}</span>
                    <span className={`flex min-h-[20px] items-center justify-center gap-1 text-xs font-bold ${removing ? 'text-red-700' : 'text-brand-700'}`}>
                      {p.selected && (removing ? <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> : <Check className="h-3.5 w-3.5" aria-hidden="true" />)}
                      {p.selected && (removing ? 'Will be deleted' : 'Selected')}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex justify-end">
            <button
              type="button"
              disabled={isProcessing || (mode === 'extract' && selectedCount === 0)}
              onClick={handleExecute}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>
                  {mode === 'remove' && 'Delete Selected Pages'}
                  {mode === 'extract' && 'Extract Pages into New PDF'}
                  {mode === 'organize' && 'Save Reordered PDF'}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {errorMessage && (
        <div className="mt-6 flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-600" />
          <p>{errorMessage}</p>
        </div>
      )}

      {downloadUrl && (
        <div className="mt-8 rounded-2xl border border-teal-200 bg-teal-50/60 p-6 sm:p-8 text-center animate-in fade-in">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-600 text-white shadow-sm mb-3">
            <CheckCircle className="h-6 w-6" />
          </div>
          <h4 className="text-xl font-bold text-slate-900">Your PDF is ready!</h4>
          <div className="mt-6 flex justify-center gap-4">
            <a
              href={downloadUrl}
              download={downloadName}
              className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow hover:bg-brand-700 transition"
            >
              <Download className="h-4 w-4" />
              <span>Download Processed PDF</span>
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
