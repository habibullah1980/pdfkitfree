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
  Check
} from 'lucide-react';
import { formatPageRanges, parsePageRanges } from '@/lib/page-ranges';

interface OrganizePdfToolProps {
  mode: 'remove' | 'extract' | 'organize';
}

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
      setDownloadUrl(null);
      setErrorMessage(null);
    }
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

  const movePage = (fromIndex: number, direction: 'left' | 'right') => {
    const toIndex = direction === 'left' ? fromIndex - 1 : fromIndex + 1;
    if (toIndex < 0 || toIndex >= pages.length) return;
    const newPages = [...pages];
    const [moved] = newPages.splice(fromIndex, 1);
    newPages.splice(toIndex, 0, moved);
    setPages(newPages);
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
                  {pages.length} total pages •{' '}
                  {mode === 'remove' && 'Click the pages you want to delete'}
                  {mode === 'extract' && 'Type page numbers or click the pages you want'}
                  {mode === 'organize' && 'Use Left / Right controls to rearrange sequence'}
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

          {/* Thumbnail list */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-[400px] overflow-y-auto p-2 border rounded-lg bg-slate-50">
            {pages.map((p, idx) => {
              const isMarked = mode === 'remove' && p.selected;
              const isLeftOut = mode === 'extract' && !p.selected;
              return (
                <div
                  key={p.id}
                  onClick={() => mode !== 'organize' && togglePageSelection(idx)}
                  className={`flex flex-col items-center p-3 rounded-lg border transition cursor-pointer select-none ${
                    isMarked
                      ? 'border-red-300 bg-red-50/50 opacity-60'
                      : isLeftOut
                        ? 'border-slate-200 bg-white hover:border-brand-300'
                        : mode === 'extract'
                          ? 'border-brand-600 bg-brand-50 shadow-xs'
                          : 'border-brand-200 bg-white shadow-xs'
                  }`}
                >
                  <span className="text-xs font-semibold text-slate-600 mb-1">
                    Page {p.originalIndex + 1}
                  </span>
                  <div className="w-16 h-22 border border-slate-200 bg-slate-100 flex items-center justify-center rounded text-xs font-bold text-slate-700">
                    P.{p.originalIndex + 1}
                  </div>

                  {mode === 'remove' && (
                    <span className={`mt-2 text-[10px] font-bold ${p.selected ? 'text-red-600' : 'text-slate-400'}`}>
                      {p.selected ? 'To Delete' : 'Keep'}
                    </span>
                  )}

                  {mode === 'extract' && (
                    <span className={`mt-2 text-[10px] font-bold flex items-center gap-0.5 ${p.selected ? 'text-teal-600' : 'text-slate-400'}`}>
                      {p.selected && <Check className="h-3 w-3" />}
                      {p.selected ? 'Extract' : 'Not selected'}
                    </span>
                  )}

                  {mode === 'organize' && (
                    <div className="flex items-center gap-1 mt-2">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          movePage(idx, 'left');
                        }}
                        className="px-1.5 py-0.5 text-xs bg-slate-100 hover:bg-slate-200 rounded disabled:opacity-30"
                      >
                        &larr;
                      </button>
                      <button
                        type="button"
                        disabled={idx === pages.length - 1}
                        onClick={(e) => {
                          e.stopPropagation();
                          movePage(idx, 'right');
                        }}
                        className="px-1.5 py-0.5 text-xs bg-slate-100 hover:bg-slate-200 rounded disabled:opacity-30"
                      >
                        &rarr;
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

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
