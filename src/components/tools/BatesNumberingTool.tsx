'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Hash, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { applyBatesNumbering, formatBatesStamp, validatePdfFileSelection, type BatesPosition } from '@/lib/pdf-phase1';

export function BatesNumberingTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [prefix, setPrefix] = useState('CONF-');
  const [suffix, setSuffix] = useState('');
  const [startNumber, setStartNumber] = useState(1);
  const [digits, setDigits] = useState(6);
  const [fontSize, setFontSize] = useState(10);
  const [position, setPosition] = useState<BatesPosition>('bottom-right');
  const [colorHex, setColorHex] = useState('#1B1A3A');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('bates-numbered.pdf');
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
      setDownloadName(selected.name.replace(/\.pdf$/i, '') + '-bates.pdf');
    } catch {
      setErrorMessage('Failed to parse PDF document.');
    }
  };

  const previewStamp = formatBatesStamp(0, {
    prefix,
    suffix,
    startNumber,
    digits,
    fontSize,
    position,
    colorHex,
  });

  const handleApply = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const buf = await file.arrayBuffer();
      const out = await applyBatesNumbering(buf, {
        prefix,
        suffix,
        startNumber,
        digits,
        fontSize,
        position,
        colorHex,
      });
      const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
    } catch {
      setErrorMessage('Failed to apply Bates numbering.');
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
          {file ? `${pageCount} page(s) • ${(file.size / 1024).toFixed(1)} KB` : 'Stamp sequential legal Bates numbers locally in your browser'}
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
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-brand-50 px-4 py-2.5">
            <span className="text-xs font-semibold text-brand-700">First Page Preview:</span>
            <span className="font-mono text-sm font-extrabold text-brand-900">{previewStamp}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Prefix</span>
              <input
                type="text"
                value={prefix}
                onChange={(e) => {
                  setPrefix(e.target.value);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Start Number</span>
              <input
                type="number"
                min={0}
                value={startNumber}
                onChange={(e) => {
                  setStartNumber(Math.max(0, parseInt(e.target.value || '0', 10)));
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Suffix (optional)</span>
              <input
                type="text"
                value={suffix}
                onChange={(e) => {
                  setSuffix(e.target.value);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Zero-Pad Digits</span>
              <input
                type="number"
                min={1}
                max={12}
                value={digits}
                onChange={(e) => {
                  setDigits(Math.max(1, Math.min(12, parseInt(e.target.value || '6', 10))));
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Position</span>
              <select
                value={position}
                onChange={(e) => {
                  setPosition(e.target.value as BatesPosition);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              >
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
                <option value="top-center">Top Center</option>
                <option value="top-left">Top Left</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Font Size</span>
                <input
                  type="number"
                  min={6}
                  max={28}
                  value={fontSize}
                  onChange={(e) => {
                    setFontSize(Math.max(6, Math.min(28, parseInt(e.target.value || '10', 10))));
                    setDownloadUrl(null);
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">Color</span>
                <input
                  type="color"
                  value={colorHex}
                  onChange={(e) => {
                    setColorHex(e.target.value);
                    setDownloadUrl(null);
                  }}
                  className="h-9 w-full cursor-pointer rounded-xl border border-slate-200 p-1"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleApply}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Hash className="h-4 w-4" />}
              {isProcessing ? 'Stamping Bates Numbers...' : 'Apply Bates Numbering'}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={downloadName}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
            )}
          </div>

          {downloadUrl && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Bates numbers applied across {pageCount} page(s)!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
