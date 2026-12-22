'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, ArrowLeftRight, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { baseName, canvasToBlob, decodeImage, drawToCanvas, formatBytes } from '@/lib/image-decode';
import {
  detectImageInputFormat,
  getAvailableOutputFormats,
  type ImageFormatOption,
} from '@/lib/phase2-tools';

const MAX_BYTES = 50 * 1024 * 1024;

export function ImageConverterTool() {
  const [file, setFile] = useState<File | null>(null);
  const [inputFormat, setInputFormat] = useState<string>('unknown');
  const [availableOutputs, setAvailableOutputs] = useState<ImageFormatOption[]>([]);
  const [selectedMime, setSelectedMime] = useState<string>('image/webp');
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

  const handleFile = (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    setResult(null);
    const fmt = detectImageInputFormat(selected.name, selected.type);
    if (fmt === 'unknown') {
      setErrorMessage('Unsupported image format. Please upload JPG, PNG, WebP, GIF, BMP, AVIF, or HEIC.');
      return;
    }
    if (selected.size > MAX_BYTES) {
      setErrorMessage(`File size (${formatBytes(selected.size)}) exceeds the 50 MB browser limit.`);
      return;
    }
    const outputs = getAvailableOutputFormats(fmt);
    setFile(selected);
    setInputFormat(fmt);
    setAvailableOutputs(outputs);
    setSelectedMime(outputs[0]?.mime ?? 'image/webp');
  };

  const selectedOption = availableOutputs.find((o) => o.mime === selectedMime) ?? availableOutputs[0];

  const handleConvert = async () => {
    if (!file || !selectedOption) return;
    setIsProcessing(true);
    setErrorMessage(null);
    setResult(null);
    try {
      const decoded = await decodeImage(file);
      try {
        const opaque = !selectedOption.supportsTransparency;
        const canvas = drawToCanvas(decoded, decoded.width, decoded.height, opaque);
        const blob = await canvasToBlob(
          canvas,
          selectedOption.mime,
          selectedOption.supportsQuality ? quality / 100 : undefined
        );
        if (blob.type !== selectedOption.mime) {
          throw new Error(`This browser does not support encoding ${selectedOption.label}.`);
        }
        setResult({
          url: URL.createObjectURL(blob),
          name: `${baseName(file.name)}.${selectedOption.ext}`,
          width: decoded.width,
          height: decoded.height,
          outBytes: blob.size,
        });
      } finally {
        decoded.close();
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to convert image.');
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
          accept="image/*,.heic,.heif"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
        />
        <Upload className="mb-3 h-10 w-10 text-brand-600" />
        <p className="text-base font-bold text-slate-800">
          {file ? file.name : 'Drop an image here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {file
            ? `Detected ${inputFormat.toUpperCase()} • ${formatBytes(file.size)}`
            : 'Supports JPG, PNG, WebP, GIF, BMP, AVIF, and HEIC locally in your browser'}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {file && selectedOption && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold text-slate-700">Output Format</span>
              <div className="mt-2 flex flex-wrap gap-2">
                {availableOutputs.map((opt) => (
                  <button
                    key={opt.mime}
                    type="button"
                    onClick={() => {
                      setSelectedMime(opt.mime);
                      setResult(null);
                    }}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                      selectedMime === opt.mime
                        ? 'border-brand-600 bg-brand-50 text-brand-700'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {!selectedOption.supportsTransparency && (
                <p className="mt-2 text-xs text-slate-500">
                  JPG does not support transparency; transparent areas will use a clean white background.
                </p>
              )}
            </div>

            {selectedOption.supportsQuality && (
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <span>Quality</span>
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
                  aria-label="Output quality"
                  className="mt-3 w-full accent-[#4B3FE4]"
                />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConvert}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowLeftRight className="h-4 w-4" />}
              {isProcessing ? 'Converting...' : `Convert to ${selectedOption.ext.toUpperCase()}`}
            </button>

            {result && (
              <a
                href={result.url}
                download={result.name}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download {selectedOption.ext.toUpperCase()}
              </a>
            )}
          </div>

          {result && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>
                Converted ({result.width} × {result.height}px) • {formatBytes(file.size)} &rarr; {formatBytes(result.outBytes)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
