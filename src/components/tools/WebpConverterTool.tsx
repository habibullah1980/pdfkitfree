'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Image as ImageIcon, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { baseName, canvasToBlob, decodeImage, drawToCanvas, formatBytes } from '@/lib/image-decode';

interface WebpConverterToolProps {
  sourceFormat: 'jpg' | 'png';
}

const MAX_BYTES = 50 * 1024 * 1024;

export function WebpConverterTool({ sourceFormat }: WebpConverterToolProps) {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(85);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{
    url: string;
    name: string;
    width: number;
    height: number;
    outBytes: number;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const prevUrlRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevUrlRef.current && prevUrlRef.current !== result?.url) {
      URL.revokeObjectURL(prevUrlRef.current);
    }
    prevUrlRef.current = result?.url ?? null;
  }, [result]);

  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);

  const isAccepted = (f: File) => {
    const lower = f.name.toLowerCase();
    if (sourceFormat === 'jpg') {
      return f.type === 'image/jpeg' || f.type === 'image/jpg' || /\.(jpe?g)$/.test(lower);
    }
    return f.type === 'image/png' || /\.png$/.test(lower);
  };

  const handleFile = (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    setResult(null);
    if (!isAccepted(selected)) {
      setErrorMessage(
        sourceFormat === 'jpg'
          ? 'Please upload a valid JPG or JPEG image.'
          : 'Please upload a valid PNG image.'
      );
      return;
    }
    if (selected.size > MAX_BYTES) {
      setErrorMessage(`File size (${formatBytes(selected.size)}) exceeds the 50 MB browser limit.`);
      return;
    }
    setFile(selected);
  };

  const handleConvert = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setResult(null);
    try {
      const decoded = await decodeImage(file);
      try {
        const opaque = sourceFormat === 'jpg';
        const canvas = drawToCanvas(decoded, decoded.width, decoded.height, opaque);
        const blob = await canvasToBlob(canvas, 'image/webp', quality / 100);
        if (blob.type !== 'image/webp') {
          throw new Error('This browser does not support WebP encoding.');
        }
        setResult({
          url: URL.createObjectURL(blob),
          name: `${baseName(file.name)}.webp`,
          width: decoded.width,
          height: decoded.height,
          outBytes: blob.size,
        });
      } finally {
        decoded.close();
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to convert image to WebP.');
    } finally {
      setIsProcessing(false);
    }
  };

  const savingsPct =
    file && result ? Math.round(((file.size - result.outBytes) / Math.max(1, file.size)) * 100) : 0;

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
          accept={sourceFormat === 'jpg' ? '.jpg,.jpeg,image/jpeg' : '.png,image/png'}
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
        />
        <Upload className="mb-3 h-10 w-10 text-brand-600" />
        <p className="text-base font-bold text-slate-800">
          {file
            ? file.name
            : sourceFormat === 'jpg'
              ? 'Drop a JPG/JPEG image here or click to upload'
              : 'Drop a PNG image here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {file
            ? formatBytes(file.size)
            : sourceFormat === 'png'
              ? 'Preserves PNG alpha transparency • 100% client-side'
              : 'Fast browser-side WebP compression • Nothing uploaded'}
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
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>WebP Output Quality</span>
              <span className="font-bold text-brand-600">{quality}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={quality}
              onChange={(e) => {
                setQuality(parseInt(e.target.value, 10));
                setResult(null);
              }}
              aria-label="WebP output quality"
              className="mt-2 w-full accent-[#4B3FE4]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
              {isProcessing ? 'Converting to WebP...' : 'Convert to WebP'}
            </button>

            {result && (
              <a
                href={result.url}
                download={result.name}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download WebP
              </a>
            )}
          </div>

          {result && (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>
                Converted ({result.width} × {result.height}px) • {formatBytes(file.size)} &rarr; {formatBytes(result.outBytes)}
                {savingsPct > 0 ? ` (${savingsPct}% smaller)` : ''}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
