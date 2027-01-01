'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Upload, RotateCw, Download, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { baseName, formatBytes } from '@/lib/image-decode';
import { exceedsClipLimit, getRotatedVideoDimensions } from '@/lib/phase2-tools';
import { ProLimitHint } from '@/components/ProLimitHint';
import { formatClipLimit, formatSizeLimit, getPlan } from '@/lib/plans';
import { usePlanLimits } from '@/lib/use-plan-limits';
import { loadVideoMetadata, recordVideoClip } from '@/lib/video-browser';

export function VideoRotatorTool() {
  const { limits, isFree } = usePlanLimits();
  const [hitLimit, setHitLimit] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [rotation, setRotation] = useState<90 | 180 | 270>(90);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<{
    url: string;
    name: string;
    bytes: number;
    width: number;
    height: number;
  } | null>(null);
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
      if (exceedsClipLimit(meta.duration, limits.videoClipSeconds)) {
        setHitLimit(true);
        URL.revokeObjectURL(url);
        setErrorMessage(`This video is ${meta.duration.toFixed(0)} seconds long. The limit is ${formatClipLimit(limits.videoClipSeconds)}.`);
        return;
      }
      setFile(selected);
      setSrcUrl(url);
      setDuration(meta.duration);
      setDims({ w: meta.width, h: meta.height });
    } catch (err) {
      URL.revokeObjectURL(url);
      setErrorMessage(err instanceof Error ? err.message : 'Unsupported video file.');
    }
  };

  const outDims = dims.w ? getRotatedVideoDimensions(dims.w, dims.h, rotation) : { width: 0, height: 0 };

  const handleRotate = async () => {
    if (!file || !srcUrl) return;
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
        startSec: 0,
        endSec: duration,
        rotationDeg: rotation,
        includeAudio: true,
        onProgress: setProgress,
        signal: ctrl.signal,
      });
      setResult({
        url: URL.createObjectURL(out.blob),
        name: `${baseName(file.name)}-rotated-${rotation}.${out.ext}`,
        bytes: out.blob.size,
        width: out.width,
        height: out.height,
      });
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to rotate video.');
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
            ? `${dims.w} × ${dims.h}px → ${outDims.width} × ${outDims.height}px (${rotation}°) • ${formatBytes(file.size)}`
            : 'Rotate MP4, WebM, or MOV videos 90°, 180°, or 270° locally in your browser'}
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
          <div>
            <span className="block text-xs font-semibold text-slate-700">Rotation Angle (Clockwise)</span>
            <div className="mt-2 flex flex-wrap gap-2">
              {([90, 180, 270] as const).map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => {
                    setRotation(deg);
                    setResult(null);
                  }}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                    rotation === deg
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {deg}° Clockwise
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-center overflow-hidden rounded-xl bg-black p-4">
            <video
              src={srcUrl}
              controls
              style={{ transform: `rotate(${rotation}deg)` }}
              className="max-h-64 max-w-full transition-transform duration-200"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleRotate()}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCw className="h-4 w-4" />}
              {isProcessing ? `Rotating (${progress}%)...` : `Rotate ${rotation}° & Export`}
            </button>

            {result && (
              <a
                href={result.url}
                download={result.name}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Download className="h-4 w-4" />
                Download Rotated Video
              </a>
            )}
          </div>

          {result && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 p-3 text-sm text-teal-800">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>
                Rotated {rotation}° ({result.width} × {result.height}px) • {formatBytes(result.bytes)}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
