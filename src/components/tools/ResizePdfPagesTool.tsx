'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Maximize2, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { resizePdfPages, validatePdfFileSelection, type PageFitMode } from '@/lib/pdf-phase1';

const PRESETS: Record<string, { label: string; wPt: number; hPt: number }> = {
  a4: { label: 'A4 (210 × 297 mm)', wPt: 595.28, hPt: 841.89 },
  letter: { label: 'US Letter (8.5 × 11 in)', wPt: 612, hPt: 792 },
  legal: { label: 'US Legal (8.5 × 14 in)', wPt: 612, hPt: 1008 },
  a3: { label: 'A3 (297 × 420 mm)', wPt: 841.89, hPt: 1190.55 },
  a5: { label: 'A5 (148 × 210 mm)', wPt: 419.53, hPt: 595.28 },
  custom: { label: 'Custom Dimensions', wPt: 595.28, hPt: 841.89 },
};

export function ResizePdfPagesTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [preset, setPreset] = useState<string>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [unit, setUnit] = useState<'mm' | 'in' | 'pt'>('mm');
  const [customW, setCustomW] = useState('210');
  const [customH, setCustomH] = useState('297');
  const [fitMode, setFitMode] = useState<PageFitMode>('fit');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('resized.pdf');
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

  const handleFile = async (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    setDownloadUrl(null);
    const validationError = validatePdfFileSelection(selected);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    try {
      const buf = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
      setFile(selected);
      setPageCount(doc.getPageCount());
      setDownloadName(selected.name.replace(/\.pdf$/i, '') + '-resized.pdf');
    } catch {
      setErrorMessage('Failed to parse PDF document.');
    }
  };

  const getTargetPoints = (): { w: number; h: number } => {
    if (preset !== 'custom') {
      const p = PRESETS[preset];
      return orientation === 'landscape' ? { w: p.hPt, h: p.wPt } : { w: p.wPt, h: p.hPt };
    }
    const rawW = parseFloat(customW) || 210;
    const rawH = parseFloat(customH) || 297;
    const factor = unit === 'mm' ? 72 / 25.4 : unit === 'in' ? 72 : 1;
    const w = rawW * factor;
    const h = rawH * factor;
    return orientation === 'landscape' && w < h ? { w: h, h: w } : { w, h };
  };

  const handleResize = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const { w, h } = getTargetPoints();
      const buf = await file.arrayBuffer();
      const out = await resizePdfPages(buf, w, h, fitMode);
      const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to resize PDF pages.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0] || null);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/40"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
        />
        <Upload className="mb-3 h-10 w-10 text-brand-600" />
        <p className="text-base font-bold text-slate-800">
          {file ? file.name : 'Drop a PDF here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {file ? `${pageCount} page(s) • ${(file.size / 1024).toFixed(1)} KB` : 'Change page size to A4, Letter, Legal, A3, A5, or custom dimensions'}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {file && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Target Page Size</span>
              <select
                value={preset}
                onChange={(e) => {
                  setPreset(e.target.value);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
              >
                {Object.entries(PRESETS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Orientation</span>
              <select
                value={orientation}
                onChange={(e) => {
                  setOrientation(e.target.value as 'portrait' | 'landscape');
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Scaling Mode</span>
              <select
                value={fitMode}
                onChange={(e) => {
                  setFitMode(e.target.value as PageFitMode);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
              >
                <option value="fit">Fit &amp; Center (keep aspect ratio)</option>
                <option value="stretch">Stretch to Fill</option>
              </select>
            </label>
          </div>

          {preset === 'custom' && (
            <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Width</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={customW}
                  onChange={(e) => {
                    setCustomW(e.target.value);
                    setDownloadUrl(null);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Height</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={customH}
                  onChange={(e) => {
                    setCustomH(e.target.value);
                    setDownloadUrl(null);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Unit</span>
                <select
                  value={unit}
                  onChange={(e) => {
                    setUnit(e.target.value as 'mm' | 'in' | 'pt');
                    setDownloadUrl(null);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                >
                  <option value="mm">Millimeters (mm)</option>
                  <option value="in">Inches (in)</option>
                  <option value="pt">Points (pt)</option>
                </select>
              </label>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResize}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Maximize2 className="h-4 w-4" />}
              {isProcessing ? 'Resizing Pages...' : 'Resize PDF Pages'}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={downloadName}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download Resized PDF
              </a>
            )}
          </div>

          {downloadUrl && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Resized all {pageCount} page(s)! Click &ldquo;Download Resized PDF&rdquo; to save.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
