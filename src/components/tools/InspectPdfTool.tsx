'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, FileSearch, Download, AlertCircle, Loader2 } from 'lucide-react';
import { inspectPdfDocument, validatePdfFileSelection, type PdfInspectionReport } from '@/lib/pdf-phase1';

export function InspectPdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [report, setReport] = useState<PdfInspectionReport | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jsonUrl, setJsonUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevUrlRef.current && prevUrlRef.current !== jsonUrl) {
      URL.revokeObjectURL(prevUrlRef.current);
    }
    prevUrlRef.current = jsonUrl;
  }, [jsonUrl]);

  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  const handleFile = async (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    setReport(null);
    setJsonUrl(null);
    const validationError = validatePdfFileSelection(selected);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    setIsProcessing(true);
    try {
      const buf = await selected.arrayBuffer();
      const res = await inspectPdfDocument(buf);
      setFile(selected);
      setReport(res);
      const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
      setJsonUrl(URL.createObjectURL(blob));
    } catch {
      setErrorMessage('Failed to inspect PDF. The file may be corrupted or unsupported.');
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
        {isProcessing ? (
          <Loader2 className="mb-3 h-10 w-10 animate-spin text-brand-600" />
        ) : (
          <Upload className="mb-3 h-10 w-10 text-brand-600" />
        )}
        <p className="text-base font-bold text-slate-800">
          {file ? file.name : 'Drop a PDF here or click to inspect'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Inspects PDF version, page boxes, fonts, form fields, attachments, and metadata locally
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {report && file && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileSearch className="h-5 w-5 text-brand-600" />
              <h2 className="text-lg font-bold text-slate-900">PDF Structure Report</h2>
            </div>
            {jsonUrl && (
              <a
                href={jsonUrl}
                download={file.name.replace(/\.pdf$/i, '') + '-inspection.json'}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                <Download className="h-3.5 w-3.5" />
                Download JSON Report
              </a>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['PDF Version', `v${report.pdfVersion}`],
              ['Pages', String(report.pageCount)],
              ['File Size', `${(report.fileSizeBytes / 1024).toFixed(1)} KB`],
              ['Indirect Objects', String(report.indirectObjectCount)],
              ['Form Fields', String(report.formFieldCount)],
              ['Embedded Files', String(report.embeddedFileCount)],
              ['Bookmarks / Outlines', report.hasOutlines ? 'Yes' : 'No'],
              ['Encrypted', report.isEncrypted ? 'Yes' : 'No'],
            ].map(([label, val]) => (
              <div key={label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</div>
                <div className="mt-1 text-base font-extrabold text-slate-900">{val}</div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-800">Fonts ({report.fonts.length})</h3>
            {report.fonts.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {report.fonts.map((f) => (
                  <span key={f} className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                    {f}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">No embedded font dictionaries found.</p>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-800">Page Dimensions</h3>
            <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-3 py-2">Page</th>
                    <th className="px-3 py-2">Points (pt)</th>
                    <th className="px-3 py-2">Millimeters</th>
                    <th className="px-3 py-2">Inches</th>
                    <th className="px-3 py-2">Rotation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.pages.map((p) => (
                    <tr key={p.pageNumber}>
                      <td className="px-3 py-2 font-bold text-slate-900">{p.pageNumber}</td>
                      <td className="px-3 py-2 text-slate-700">{p.widthPt} × {p.heightPt}</td>
                      <td className="px-3 py-2 text-slate-700">{p.widthMm} × {p.heightMm} mm</td>
                      <td className="px-3 py-2 text-slate-700">{p.widthIn} × {p.heightIn} in</td>
                      <td className="px-3 py-2 text-slate-700">{p.rotationDeg}° ({p.orientation})</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
