'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, FileMinus, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { openPdfDocument } from '@/lib/pdfjs-client';
import { computeNonWhiteRatio, removePagesByIndices } from '@/lib/pdf-phase1';

interface PageScanResult {
  pageNumber: number;
  nonWhitePct: number;
  hasText: boolean;
  isBlank: boolean;
  selectedForRemoval: boolean;
}

export function RemoveBlankPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [thresholdPct, setThresholdPct] = useState<number>(0.2); // <= 0.2% non-white pixels & no text => blank
  const [scans, setScans] = useState<PageScanResult[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('cleaned.pdf');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevUrlRef.current && prevUrlRef.current !== downloadUrl) {
      URL.revokeObjectURL(prevUrlRef.current);
    }
    prevUrlRef.current = downloadUrl;
  }, [downloadUrl]);

  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  const scanFile = async (selected: File, thresh: number) => {
    setIsScanning(true);
    setErrorMessage(null);
    setDownloadUrl(null);
    try {
      const buffer = await selected.arrayBuffer();
      const pdf = await openPdfDocument(buffer);
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas unavailable');

        const results: PageScanResult[] = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const vp = page.getViewport({ scale: 0.5 });
          canvas.width = Math.max(1, Math.floor(vp.width));
          canvas.height = Math.max(1, Math.floor(vp.height));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;

          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const ratioPct = computeNonWhiteRatio(img.data) * 100;
          const textContent = await page.getTextContent();
          const hasText = textContent.items.some((item: unknown) =>
            Boolean(item && typeof item === 'object' && 'str' in item && typeof (item as { str: unknown }).str === 'string' && (item as { str: string }).str.trim().length > 0)
          );
          const isBlank = !hasText && ratioPct <= thresh;
          results.push({
            pageNumber: i,
            nonWhitePct: Math.round(ratioPct * 100) / 100,
            hasText,
            isBlank,
            selectedForRemoval: isBlank,
          });
          page.cleanup();
        }
        setFile(selected);
        setScans(results);
        setDownloadName(selected.name.replace(/\.pdf$/i, '') + '-no-blanks.pdf');
      } finally {
        await pdf.destroy();
      }
    } catch {
      setErrorMessage('Failed to scan PDF pages for blank content.');
    } finally {
      setIsScanning(false);
    }
  };

  const handleThresholdChange = (nextThresh: number) => {
    setThresholdPct(nextThresh);
    setDownloadUrl(null);
    setScans((prev) =>
      prev.map((p) => {
        const isBlank = !p.hasText && p.nonWhitePct <= nextThresh;
        return { ...p, isBlank, selectedForRemoval: isBlank };
      })
    );
  };

  const togglePage = (pageNumber: number) => {
    setDownloadUrl(null);
    setScans((prev) =>
      prev.map((p) => (p.pageNumber === pageNumber ? { ...p, selectedForRemoval: !p.selectedForRemoval } : p))
    );
  };

  const handleRemove = async () => {
    if (!file) return;
    const toRemove = scans.filter((s) => s.selectedForRemoval).map((s) => s.pageNumber - 1);
    if (toRemove.length === 0) {
      setErrorMessage('No pages are selected for removal.');
      return;
    }
    if (toRemove.length >= scans.length) {
      setErrorMessage('Cannot remove every page from the PDF.');
      return;
    }
    setIsRemoving(true);
    setErrorMessage(null);
    try {
      const buf = await file.arrayBuffer();
      const out = await removePagesByIndices(buf, toRemove);
      const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to remove blank pages.');
    } finally {
      setIsRemoving(false);
    }
  };

  const selectedCount = scans.filter((s) => s.selectedForRemoval).length;

  return (
    <div className="space-y-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const f = e.dataTransfer.files?.[0];
          if (f) void scanFile(f, thresholdPct);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/40"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void scanFile(f, thresholdPct);
          }}
        />
        {isScanning ? (
          <Loader2 className="mb-3 h-10 w-10 animate-spin text-brand-600" />
        ) : (
          <Upload className="mb-3 h-10 w-10 text-brand-600" />
        )}
        <p className="text-base font-bold text-slate-800">
          {isScanning ? 'Scanning pages for blank content...' : file ? file.name : 'Drop a PDF here or click to scan for blank pages'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Automatically detects empty or near-blank scanned pages locally in your browser
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {scans.length > 0 && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Scan Summary: {selectedCount} blank page(s) selected out of {scans.length}
              </h2>
              <p className="text-xs text-slate-500">Click any page badge below to include or exclude it from removal.</p>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <span>Sensitivity:</span>
              <select
                value={thresholdPct}
                onChange={(e) => handleThresholdChange(parseFloat(e.target.value))}
                className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
              >
                <option value={0.05}>Strict (0.05% ink)</option>
                <option value={0.2}>Balanced (0.2% ink)</option>
                <option value={1.0}>Aggressive (1.0% ink)</option>
              </select>
            </label>
          </div>

          <div className="grid max-h-64 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-4 md:grid-cols-6">
            {scans.map((s) => (
              <button
                key={s.pageNumber}
                type="button"
                onClick={() => togglePage(s.pageNumber)}
                className={`rounded-xl border p-2.5 text-left text-xs transition ${
                  s.selectedForRemoval
                    ? 'border-red-300 bg-red-50 text-red-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="font-bold">Page {s.pageNumber}</div>
                <div className="mt-0.5 text-[11px]">
                  {s.selectedForRemoval ? 'Remove (blank)' : 'Keep'} • {s.nonWhitePct}%
                </div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRemove}
              disabled={isRemoving || selectedCount === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isRemoving ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileMinus className="h-4 w-4" />}
              {isRemoving ? 'Removing Pages...' : `Remove ${selectedCount} Blank Page(s)`}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={downloadName}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download Cleaned PDF
              </a>
            )}
          </div>

          {downloadUrl && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Removed {selectedCount} blank page(s)! Remaining pages: {scans.length - selectedCount}.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
