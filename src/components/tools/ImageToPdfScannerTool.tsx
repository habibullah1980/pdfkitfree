'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  FilePlus2,
  Download,
  AlertCircle,
  CheckCircle,
  Loader2,
  ArrowUp,
  ArrowDown,
  Trash2,
} from 'lucide-react';
import { canvasToBlob, decodeImage, drawToCanvas, formatBytes } from '@/lib/image-decode';
import { planImageEmbed, type ImageEmbedPlan } from '@/lib/image-bytes';
import {
  buildImageScanPdf,
  detectImageInputFormat,
  type ScanImageInput,
  type ScanOrientation,
  type ScanPageSize,
} from '@/lib/phase2-tools';

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
  embed: Exclude<ImageEmbedPlan, 'damaged'>;
}

interface ImageToPdfScannerToolProps {
  mode?: 'scanner' | 'jpg' | 'png';
}

export function ImageToPdfScannerTool({ mode = 'scanner' }: ImageToPdfScannerToolProps = {}) {
  const [items, setItems] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<ScanPageSize>(mode === 'scanner' ? 'a4' : 'auto');
  const [orientation, setOrientation] = useState<ScanOrientation>('auto');
  const [marginPt, setMarginPt] = useState<number>(mode === 'scanner' ? 24 : 0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<string[]>([]);
  const prevDownloadRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevDownloadRef.current && prevDownloadRef.current !== downloadUrl) {
      URL.revokeObjectURL(prevDownloadRef.current);
    }
    prevDownloadRef.current = downloadUrl;
  }, [downloadUrl]);

  useEffect(() => {
    const previewUrls = previewUrlsRef.current;
    return () => {
      if (prevDownloadRef.current) URL.revokeObjectURL(prevDownloadRef.current);
      for (const u of previewUrls) URL.revokeObjectURL(u);
    };
  }, []);

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMessage(null);
    setDownloadUrl(null);
    const next: QueuedImage[] = [];

    for (const f of Array.from(fileList)) {
      const fmt = detectImageInputFormat(f.name, f.type);
      if (fmt === 'unknown') {
        setErrorMessage(`Unsupported file "${f.name}". Please upload JPG, PNG, WebP, GIF, BMP, AVIF, or HEIC images.`);
        continue;
      }
      if (mode === 'jpg' && fmt !== 'jpg') {
        setErrorMessage(`"${f.name}" is not a JPG/JPEG image. Use Image to PDF Scanner for other image formats.`);
        continue;
      }
      if (mode === 'png' && fmt !== 'png') {
        setErrorMessage(`"${f.name}" is not a PNG image. Use Image to PDF Scanner for other image formats.`);
        continue;
      }
      try {
        const embed = planImageEmbed(new Uint8Array(await f.arrayBuffer()));
        if (embed === 'damaged') {
          setErrorMessage(`"${f.name}" is damaged or only partly downloaded. Get a fresh copy of the image and add it again.`);
          continue;
        }
        const decoded = await decodeImage(f);
        const w = decoded.width;
        const h = decoded.height;
        decoded.close();
        const url = URL.createObjectURL(f);
        previewUrlsRef.current.push(url);
        next.push({
          id: `${f.name}-${f.size}-${Math.random().toString(36).slice(2)}`,
          file: f,
          previewUrl: url,
          width: w,
          height: h,
          embed,
        });
      } catch {
        setErrorMessage(`Could not read "${f.name}" as an image.`);
      }
    }

    if (next.length > 0) {
      setItems((prev) => [...prev, ...next]);
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setDownloadUrl(null);
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setDownloadUrl(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleGenerate = async () => {
    if (items.length === 0) return;
    setIsProcessing(true);
    setErrorMessage(null);
    try {
      const scanInputs: ScanImageInput[] = [];
      for (const item of items) {
        if (item.embed !== 'redraw') {
          scanInputs.push({
            bytes: new Uint8Array(await item.file.arrayBuffer()),
            kind: item.embed,
            width: item.width,
            height: item.height,
          });
        } else {
          const decoded = await decodeImage(item.file);
          try {
            const canvas = drawToCanvas(decoded, decoded.width, decoded.height, true);
            const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
            scanInputs.push({
              bytes: new Uint8Array(await jpgBlob.arrayBuffer()),
              kind: 'jpg',
              width: decoded.width,
              height: decoded.height,
            });
          } finally {
            decoded.close();
          }
        }
      }

      const pdfBytes = await buildImageScanPdf(scanInputs, { pageSize, orientation, marginPt });
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      setDownloadUrl(URL.createObjectURL(blob));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to build PDF.');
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
          void addFiles(e.dataTransfer.files);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/40"
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={
            mode === 'jpg'
              ? '.jpg,.jpeg,image/jpeg'
              : mode === 'png'
                ? '.png,image/png'
                : 'image/*,.heic,.heif'
          }
          className="hidden"
          onChange={(e) => void addFiles(e.target.files)}
        />
        <Upload className="mb-3 h-10 w-10 text-brand-600" />
        <p className="text-base font-bold text-slate-800">
          {mode === 'jpg'
            ? 'Drop JPG/JPEG photos here (multi-file supported)'
            : mode === 'png'
              ? 'Drop PNG images here (multi-file supported)'
              : 'Drop scanned photos or images here (multi-file supported)'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Reorder pages, pick page size &amp; margins, and export one PDF locally in your browser
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {items.length > 0 && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Page Size</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value as ScanPageSize);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              >
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="legal">US Legal (8.5 × 14 in)</option>
                <option value="auto">Auto (match image size)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Orientation</span>
              <select
                value={orientation}
                disabled={pageSize === 'auto'}
                onChange={(e) => {
                  setOrientation(e.target.value as ScanOrientation);
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900 disabled:opacity-50"
              >
                <option value="auto">Auto (per image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Page Margin</span>
              <select
                value={marginPt}
                onChange={(e) => {
                  setMarginPt(parseInt(e.target.value, 10));
                  setDownloadUrl(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              >
                <option value={0}>None (Full Bleed)</option>
                <option value={18}>Small (0.25 in)</option>
                <option value={24}>Standard (0.33 in)</option>
                <option value={36}>Wide (0.5 in)</option>
              </select>
            </label>
          </div>

          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {items.map((item, idx) => (
              <li key={item.id} className="flex items-center justify-between gap-3 p-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-700">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900">{item.file.name}</div>
                    <div className="text-xs text-slate-500">
                      {item.width} × {item.height}px • {formatBytes(item.file.size)}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => moveItem(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move up"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveItem(idx, 1)}
                    disabled={idx === items.length - 1}
                    aria-label="Move down"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Remove image"
                    className="rounded-lg border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <FilePlus2 className="h-4 w-4" />}
              {isProcessing ? 'Building PDF...' : `Create PDF (${items.length} page${items.length === 1 ? '' : 's'})`}
            </button>

            {downloadUrl && (
              <a
                href={downloadUrl}
                download={
                  mode === 'jpg'
                    ? 'jpg-to-pdf.pdf'
                    : mode === 'png'
                      ? 'png-to-pdf.pdf'
                      : 'scanned-document.pdf'
                }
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
              <span>Scanned PDF ready ({items.length} pages)!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
