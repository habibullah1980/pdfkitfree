'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, FileText, Download, AlertCircle, CheckCircle, Loader2, Trash2, Save } from 'lucide-react';
import { readPdfMetadata, updatePdfMetadata, validatePdfFileSelection, type PdfMetadataFields } from '@/lib/pdf-phase1';

const EMPTY_META: PdfMetadataFields = {
  title: '',
  author: '',
  subject: '',
  keywords: '',
  creator: '',
  producer: '',
  creationDate: '',
  modificationDate: '',
};

export function MetadataEditorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState(0);
  const [fields, setFields] = useState<PdfMetadataFields>(EMPTY_META);
  const [stripAll, setStripAll] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('updated-metadata.pdf');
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
      const info = await readPdfMetadata(buf);
      setFile(selected);
      setPageCount(info.pageCount);
      setFields(info.metadata);
      setStripAll(false);
      setDownloadName(selected.name.replace(/\.pdf$/i, '') + '-metadata.pdf');
    } catch {
      setErrorMessage('Failed to read PDF metadata. The file may be corrupted or encrypted.');
    }
  };

  const handleClearAll = () => {
    setFields(EMPTY_META);
    setStripAll(true);
    setDownloadUrl(null);
  };

  const handleSave = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const buf = await file.arrayBuffer();
      const out = await updatePdfMetadata(buf, fields, { stripAll });
      const blob = new Blob([out as BlobPart], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
    } catch {
      setErrorMessage('Failed to save updated PDF metadata.');
    } finally {
      setIsProcessing(false);
    }
  };

  const updateField = (key: keyof PdfMetadataFields, value: string) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setDownloadUrl(null);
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
          {file ? `${pageCount} page(s) • ${(file.size / 1024).toFixed(1)} KB` : 'All metadata edits happen locally in your browser'}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-brand-600" />
              <h2 className="text-lg font-bold text-slate-900">Document Properties</h2>
            </div>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Strip all metadata
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {(
              [
                ['title', 'Title', 'Document title'],
                ['author', 'Author', 'Author or organization'],
                ['subject', 'Subject', 'Brief subject or description'],
                ['keywords', 'Keywords (comma-separated)', 'invoice, contract, 2026'],
                ['creator', 'Creator Application', 'e.g. Microsoft Word, PDFKitFree'],
                ['producer', 'PDF Producer', 'e.g. pdf-lib'],
              ] as const
            ).map(([key, label, placeholder]) => (
              <label key={key} className="block space-y-1">
                <span className="text-xs font-semibold text-slate-700">{label}</span>
                <input
                  type="text"
                  value={fields[key]}
                  onChange={(e) => updateField(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
                />
              </label>
            ))}

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Creation Date (UTC)</span>
              <input
                type="datetime-local"
                value={fields.creationDate}
                onChange={(e) => updateField('creationDate', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Modification Date (UTC)</span>
              <input
                type="datetime-local"
                value={fields.modificationDate}
                onChange={(e) => updateField('modificationDate', e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand-600"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isProcessing ? 'Saving PDF...' : 'Save Updated PDF'}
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
              <span>Metadata updated! Click &ldquo;Download PDF&rdquo; to save {downloadName}.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
