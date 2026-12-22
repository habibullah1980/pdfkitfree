'use client';

import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Upload, Camera, Download, AlertCircle, Loader2, Archive } from 'lucide-react';
import { baseName, canvasToBlob, formatBytes } from '@/lib/image-decode';
import { computeFrameTimestamps } from '@/lib/phase2-tools';
import { loadVideoMetadata, seekVideo } from '@/lib/video-browser';

interface ExtractedFrame {
  id: string;
  timestamp: number;
  url: string;
  name: string;
  bytes: Uint8Array;
}

export function VideoFrameExtractorTool() {
  const [file, setFile] = useState<File | null>(null);
  const [srcUrl, setSrcUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [dims, setDims] = useState({ w: 0, h: 0 });
  const [timestamp, setTimestamp] = useState(0);
  const [format, setFormat] = useState<'png' | 'jpg'>('png');
  const [batchCount, setBatchCount] = useState(5);
  const [frames, setFrames] = useState<ExtractedFrame[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewVideoRef = useRef<HTMLVideoElement>(null);
  const prevSrcRef = useRef<string | null>(null);
  const outUrlsRef = useRef<string[]>([]);

  const revokeOutputs = () => {
    for (const u of outUrlsRef.current) URL.revokeObjectURL(u);
    outUrlsRef.current = [];
  };

  useEffect(() => {
    if (prevSrcRef.current && prevSrcRef.current !== srcUrl) URL.revokeObjectURL(prevSrcRef.current);
    prevSrcRef.current = srcUrl;
  }, [srcUrl]);

  useEffect(() => {
    return () => {
      if (prevSrcRef.current) URL.revokeObjectURL(prevSrcRef.current);
      revokeOutputs();
    };
  }, []);

  const handleFile = async (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    revokeOutputs();
    setFrames([]);
    setZipUrl(null);
    if (!selected.type.startsWith('video/') && !/\.(mp4|webm|mov|m4v|ogv)$/i.test(selected.name)) {
      setErrorMessage('Please upload a valid video file (MP4, WebM, or MOV).');
      return;
    }
    const url = URL.createObjectURL(selected);
    try {
      const meta = await loadVideoMetadata(url);
      setFile(selected);
      setSrcUrl(url);
      setDuration(meta.duration);
      setDims({ w: meta.width, h: meta.height });
      setTimestamp(Math.round((meta.duration / 2) * 10) / 10);
    } catch (err) {
      URL.revokeObjectURL(url);
      setErrorMessage(err instanceof Error ? err.message : 'Unsupported video file.');
    }
  };

  const captureTimestamps = async (timestamps: number[]) => {
    if (!file || !srcUrl || timestamps.length === 0) return;
    setIsProcessing(true);
    setErrorMessage(null);
    revokeOutputs();
    setFrames([]);
    setZipUrl(null);

    try {
      const video = document.createElement('video');
      video.preload = 'auto';
      video.muted = true;
      video.playsInline = true;
      video.src = srcUrl;
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('Failed to load video frames.'));
      });

      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context unavailable.');

      const mime = format === 'png' ? 'image/png' : 'image/jpeg';
      const extracted: ExtractedFrame[] = [];
      const urls: string[] = [];

      for (let i = 0; i < timestamps.length; i++) {
        const t = Math.max(0, Math.min(duration, timestamps[i]));
        await seekVideo(video, t);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const blob = await canvasToBlob(canvas, mime, format === 'jpg' ? 0.92 : undefined);
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const url = URL.createObjectURL(blob);
        urls.push(url);
        extracted.push({
          id: `${i}-${t}`,
          timestamp: t,
          url,
          name: `${baseName(file.name)}-frame-${t.toFixed(2)}s.${format}`,
          bytes,
        });
      }

      let nextZip: string | null = null;
      if (extracted.length > 1) {
        const zip = new JSZip();
        extracted.forEach((f) => zip.file(f.name, f.bytes));
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        nextZip = URL.createObjectURL(zipBlob);
        urls.push(nextZip);
      }

      video.removeAttribute('src');
      video.load();

      outUrlsRef.current = urls;
      setFrames(extracted);
      setZipUrl(nextZip);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to extract video frames.');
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
            : 'Capture high-resolution PNG or JPG frames at any timestamp locally in your browser'}
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {file && srcUrl && (
        <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <video
            ref={previewVideoRef}
            src={srcUrl}
            controls
            onTimeUpdate={() => {
              if (previewVideoRef.current) {
                setTimestamp(Math.round(previewVideoRef.current.currentTime * 10) / 10);
              }
            }}
            className="max-h-72 w-full rounded-xl bg-black"
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Timestamp (sec)</span>
              <input
                type="number"
                min={0}
                max={duration}
                step={0.1}
                value={timestamp}
                onChange={(e) => {
                  const next = Math.max(0, Math.min(duration, parseFloat(e.target.value) || 0));
                  setTimestamp(next);
                  if (previewVideoRef.current) previewVideoRef.current.currentTime = next;
                }}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Image Format</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'png' | 'jpg')}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              >
                <option value="png">PNG (Lossless)</option>
                <option value="jpg">JPG (Compact)</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-slate-700">Multi-Frame Count</span>
              <select
                value={batchCount}
                onChange={(e) => setBatchCount(parseInt(e.target.value, 10))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-900"
              >
                <option value={5}>5 evenly-spaced frames</option>
                <option value={10}>10 evenly-spaced frames</option>
                <option value={15}>15 evenly-spaced frames</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void captureTimestamps([timestamp])}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:opacity-50"
            >
              {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              Extract Frame at {timestamp.toFixed(1)}s
            </button>

            <button
              type="button"
              onClick={() => void captureTimestamps(computeFrameTimestamps(duration, batchCount))}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 rounded-xl border border-brand-600 bg-brand-50 px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-100 disabled:opacity-50"
            >
              Extract {batchCount} Frames
            </button>

            {zipUrl && frames.length > 1 && (
              <a
                href={zipUrl}
                download={`${baseName(file.name)}-frames.zip`}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-teal-700"
              >
                <Archive className="h-4 w-4" />
                Download All as ZIP
              </a>
            )}
          </div>

          {frames.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
              {frames.map((frame) => (
                <div key={frame.id} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/70">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={frame.url} alt={`Frame at ${frame.timestamp.toFixed(2)}s`} className="aspect-video w-full object-contain bg-black" />
                  <div className="flex items-center justify-between gap-2 p-2.5">
                    <span className="text-xs font-bold text-slate-700">{frame.timestamp.toFixed(2)}s</span>
                    <a
                      href={frame.url}
                      download={frame.name}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-teal-700"
                    >
                      <Download className="h-3 w-3" />
                      Save
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
