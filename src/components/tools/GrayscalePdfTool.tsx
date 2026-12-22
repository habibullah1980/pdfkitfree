'use client';

import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Upload, Contrast, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { openPdfDocument } from '@/lib/pdfjs-client';
import { toGrayscaleRgba } from '@/lib/pdf-phase1';

export function GrayscalePdfTool() {
  const [file, setFile] = useState<File | null>(null);
  const [dpiScale, setDpiScale] = useState<number>(2); // ~144 DPI default
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadName, setDownloadName] = useState('grayscale.pdf');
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

  const handleFile = (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    setDownloadUrl(null);
    if (!selected.type.includes('pdf') && !selected.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Please upload a valid PDF file.');
      return;
    }
    setFile(selected);
    setDownloadName(selected.name.replace(/\.pdf$/i, '') + '-grayscale.pdf');
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setDownloadUrl(null);

    try {
      const buffer = await file.arrayBuffer();
      const srcPdf = await openPdfDocument(buffer);
      try {
        const numPages = srcPdf.numPages;

        const outDoc = await PDFDocument.create();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas 2D context unavailable');

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          setProgress({ current: pageNum, total: numPages });
          const page = await srcPdf.getPage(pageNum);
          const baseViewport = page.getViewport({ scale: 1 });
          const renderViewport = page.getViewport({ scale: dpiScale });

          canvas.width = Math.max(1, Math.floor(renderViewport.width));
          canvas.height = Math.max(1, Math.floor(renderViewport.height));
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: ctx, viewport: renderViewport }).promise;
          const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          toGrayscaleRgba(imgData.data);
          ctx.putImageData(imgData, 0, 0);

          const jpegBlob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error('Failed to encode canvas'))),
              'image/jpeg',
              0.9
            );
          });
          const jpgBytes = new Uint8Array(await jpegBlob.arrayBuffer());
          const embedded = await outDoc.embedJpg(jpgBytes);
          const outPage = outDoc.addPage([baseViewport.width, baseViewport.height]);
          outPage.drawImage(embedded, {
            x: 0,
            y: 0,
            width: baseViewport.width,
            height: baseViewport.height,
          });
          page.cleanup();
        }

        const outBytes = await outDoc.save();
        const blob = new Blob([outBytes as BlobPart], { type: 'application/pdf' });
        setDownloadUrl(URL.createObjectURL(blob));
      } finally {
        await srcPdf.destroy();
      }
    } catch {
      setErrorMessage('Failed to convert PDF to grayscale. Ensure the PDF is not password-protected.');
    } finally {
      setIsProcessing(false);
      setProgress(null);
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
          {file ? file.name : 'Drop a color PDF here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Converts all pages to black & white grayscale locally'}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {file && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Render Quality</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {[
                { label: 'Standard (144 DPI)', value: 2 },
                { label: 'High (216 DPI)', value: 3 },
                { label: 'Compact (108 DPI)', value: 1.5 },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setDpiScale(opt.value);
                    setDownloadUrl(null);
                  }}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                    dpiScale === opt.value
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Pages are rasterized to true grayscale and re-assembled at their original page dimensions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Contrast className="h-4 w-4" />}
              {isProcessing && progress
                ? `Converting page ${progress.current} of ${progress.total}...`
                : 'Convert to Grayscale'}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={downloadName}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download Grayscale PDF
              </a>
            )}
          </div>

          {downloadUrl && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Converted to grayscale! Click &ldquo;Download Grayscale PDF&rdquo; to save {downloadName}.</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
