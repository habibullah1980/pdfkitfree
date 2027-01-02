'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, Scissors, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { baseName, formatBytes } from '@/lib/image-decode';
import { validateTrimRange } from '@/lib/phase2-tools';
import { ProLimitHint } from '@/components/ProLimitHint';
import { formatClipLimit, formatSizeLimit, getPlan } from '@/lib/plans';
import { usePlanLimits } from '@/lib/use-plan-limits';
import { loadVideoMetadata, recordVideoClip } from '@/lib/video-browser';

export function VideoTrimmerTool() {
  const { limits, isFree } = usePlanLimits();
  const [hitLimit, setHitLimit] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; name: string; bytes: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const prevSrcRef = useRef<string | null>(null);
  const prevOutRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevSrcRef.current && prevSrcRef.current !== srcUrl) URL.revokeObjectURL(prevSrcRef.current);
    prevSrcRef.current = srcUrl;
  }, [srcUrl]);

  useEffect(() => {
    if (prevOutRef.current && prevOutRef.current !== result?.url) URL.revokeObjectURL(prevOutRef.current);
    prevOutRef.current = result?.url ?? null;
  }, [result]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (prevSrcRef.current) URL.revokeObjectURL(prevSrcRef.current);
      if (prevOutRef.current) URL.revokeObjectURL(prevOutRef.current);
    };
  }, []);

  const handleFile = async (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    setResult(null);
    if (!selected.type.startsWith('video/') && !/\.(mp4|webm|mov|m4v|ogv)$/i.test(selected.name)) {
      setErrorMessage('Please upload a valid video file (MP4, WebM, or MOV).');
      return;
    }
    setHitLimit(false);
    if (selected.size > limits.videoFileMb * 1024 * 1024) {
      setHitLimit(true);
      setErrorMessage(`File (${formatBytes(selected.size)}) is over the ${formatSizeLimit(limits.videoFileMb)} limit.`);
      return;
    }
    const url = URL.createObjectURL(selected);
    try {
      const meta = await loadVideoMetadata(url);
      setFile(selected);
      setSrcUrl(url);
      setDuration(meta.duration);
      setDims({ w: meta.width, h: meta.height });
      setStartSec(0);
      setHitLimit(meta.duration > limits.videoClipSeconds);
      setEndSec(Math.round(Math.min(meta.duration, limits.videoClipSeconds) * 10) / 10);
    } catch (err) {
      URL.revokeObjectURL(url);
      setErrorMessage(err instanceof Error ? err.message : 'Unsupported video file.');
    }
  };

  const validation = validateTrimRange(startSec, endSec, duration, limits.videoClipSeconds);

  const handleTrim = async () => {
    if (!file || !srcUrl || !validation.valid) {
      if (validation.error) setErrorMessage(validation.error);
      return;
    }
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setIsProcessing(true);
    setProgress(0);
    setErrorMessage(null);
    setResult(null);

    try {
      const out = await recordVideoClip({
        srcUrl,
        startSec,
        endSec,
        rotationDeg: 0,
        includeAudio: true,
        onProgress: setProgress,
        signal: ctrl.signal,
      });
      setResult({
        url: URL.createObjectURL(out.blob),
        name: `${baseName(file.name)}-trimmed.${out.ext}`,
        bytes: out.blob.size,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to trim video.');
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
          void handleFile(e.dataTransfer.files?.[0] || null);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/40"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0] || null)}
        />
        <Upload className="mb-3 h-10 w-10 text-brand-600" />
        <p className="text-base font-bold text-slate-800">
          {file ? file.name : 'Drop a video here or click to upload'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {file
            ? `${dims.w} × ${dims.h}px • Duration: ${duration.toFixed(1)}s • ${formatBytes(file.size)}`
            : 'Trim MP4, WebM, or MOV clips locally in your browser via MediaRecorder'}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}
      <ProLimitHint show={isFree && hitLimit}>
        Pro works with videos up to {formatClipLimit(getPlan('pro').limits.videoClipSeconds)} long and {formatSizeLimit(getPlan('pro').limits.videoFileMb)}.
      </ProLimitHint>

      {file && srcUrl && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <video src={srcUrl} controls className="max-h-72 w-full rounded-xl bg-black" />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Start Time (sec)</span>
              <input
                type="number"
                min={0}
                max={Math.max(0, duration - 0.2)}
                step={0.1}
                value={startSec}
                onChange={(e) => {
                  setStartSec(parseFloat(e.target.value) || 0);
                  setResult(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">End Time (sec)</span>
              <input
                type="number"
                min={0.2}
                max={duration}
                step={0.1}
                value={endSec}
                onChange={(e) => {
                  setEndSec(parseFloat(e.target.value) || 0);
                  setResult(null);
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs">
              <div className="font-semibold text-slate-600">Selected Clip</div>
              <div className="mt-1 text-base font-extrabold text-slate-900">
                {validation.valid ? `${validation.clipDuration.toFixed(1)}s` : 'Invalid range'}
              </div>
            </div>
          </div>

          {!validation.valid && validation.error && (
            <p className="text-xs font-semibold text-red-600">{validation.error}</p>
          )}

          <p className="text-xs text-slate-500">
            Browser limitation: exports in your browser&apos;s native WebM/MP4 format at real-time playback speed (up to {formatClipLimit(limits.videoClipSeconds)} per clip).
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleTrim()}
              disabled={isProcessing || !validation.valid}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Scissors className="h-4 w-4" />}
              {isProcessing ? `Trimming (${progress}%)...` : 'Trim & Export Video'}
            </button>

            {result && (
              <a
                href={result.url}
                download={result.name}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download Trimmed Video
              </a>
            )}
          </div>

          {result && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Trimmed clip ready ({formatBytes(result.bytes)})!</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
