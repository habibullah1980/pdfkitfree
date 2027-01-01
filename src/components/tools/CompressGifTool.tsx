'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, Film, Minimize2 } from 'lucide-react';
import { baseName, formatBytes } from '@/lib/image-decode';
import type { GifInfo } from '@/lib/gif';
import { openGif, shrinkGif } from '@/lib/gif-canvas';
import { FileDrop, Notice, Working, card, checkerboard, chip, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const STRENGTHS = [
  { name: 'Light', colors: 256, tolerance: 5, hint: 'Hardly visible.' },
  { name: 'Medium', colors: 128, tolerance: 10, hint: 'A good balance for most GIFs.' },
  { name: 'Strong', colors: 48, tolerance: 18, hint: 'Smallest file. Skies and skin can show bands or streaks.' },
];

export function CompressGifTool() {
  const [file, setFile] = useState<File | null>(null);
  const [gif, setGif] = useState<{ bytes: Uint8Array; info: GifInfo; url: string } | null>(null);
  const [strength, setStrength] = useState(1);
  const [scale, setScale] = useState(1);
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; size: number; width: number; height: number; frames: number } | null>(null);
  const stop = useRef(false);

  useEffect(() => () => void (gif && URL.revokeObjectURL(gif.url)), [gif]);
  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result]);
  useEffect(() => () => void (stop.current = true), []);

  const open = async ([f]: File[]) => {
    setError(null);
    try {
      const opened = await openGif(f);
      setFile(f);
      setGif({ ...opened, url: URL.createObjectURL(f) });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const change = (apply: () => void) => {
    apply();
    setResult(null);
  };

  const run = async () => {
    if (!gif) return;
    stop.current = false;
    setBusy(true);
    setError(null);
    setResult(null);
    setPercent(0);
    try {
      const { colors, tolerance } = STRENGTHS[strength];
      const out = await shrinkGif(gif.bytes, gif.info, { colors, tolerance, scale, step }, setPercent, () => stop.current);
      if (out) {
        const url = URL.createObjectURL(new Blob([out.bytes as BlobPart], { type: 'image/gif' }));
        setResult({ url, size: out.bytes.length, width: out.width, height: out.height, frames: out.frames });
      }
    } catch (e) {
      setError((e as Error).message || 'This GIF could not be compressed.');
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setGif(null);
    setResult(null);
    setError(null);
  };

  const smaller = file && result ? Math.round((1 - result.size / file.size) * 100) : 0;

  return (
    <div className={card}>
      {!gif && <FileDrop icon={Film} title="Choose a GIF" hint="Animated or still, up to 100 MB. It stays on your device." button="Select GIF" accept="image/gif,.gif" onFiles={(f) => void open(f)} />}
      {error && <Notice>{error}</Notice>}

      {gif && file && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-200 p-2" style={checkerboard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={result?.url ?? gif.url} alt={result ? 'The compressed GIF' : 'Your GIF'} className="block max-h-[60vh] max-w-full" />
            </div>
            <p className="mt-2 break-words text-sm text-ink-muted">
              {file.name}: {gif.info.width} × {gif.info.height} px, {gif.info.delays.length} frames, {gif.info.seconds.toFixed(1)} s, {formatBytes(file.size)}
            </p>
            {result && smaller > 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-2xl bg-teal-50 px-4 py-3 font-bold text-teal-900" role="status">
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                {smaller}% smaller: {formatBytes(result.size)}, {result.width} × {result.height} px, {result.frames} frames.
              </p>
            )}
            {result && smaller <= 0 && (
              <Notice warning>These settings did not make your GIF smaller ({formatBytes(result.size)}). Choose a stronger setting, a smaller size or fewer frames.</Notice>
            )}
          </div>

          {busy ? (
            <Working text={`Compressing, ${percent}%`} percent={percent} onStop={() => void (stop.current = true)} />
          ) : (
            <div className="space-y-6">
              <fieldset>
                <legend className={label}>Strength</legend>
                <div className="flex flex-wrap gap-2">
                  {STRENGTHS.map((s, i) => (
                    <button key={s.name} type="button" aria-pressed={strength === i} onClick={() => change(() => setStrength(i))} className={chip(strength === i)}>
                      {s.name}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-sm text-ink-muted">{STRENGTHS[strength].hint}</p>
              </fieldset>
              <div>
                <label htmlFor="cg-size" className={label}>Size</label>
                <select id="cg-size" className={field} value={scale} onChange={(e) => change(() => setScale(Number(e.target.value)))}>
                  {[1, 0.75, 0.5, 0.25].map((s) => (
                    <option key={s} value={s}>
                      {s === 1 ? 'Same as now' : `${s * 100}%`}: {Math.max(1, Math.round(gif.info.width * s))} × {Math.max(1, Math.round(gif.info.height * s))} px
                    </option>
                  ))}
                </select>
              </div>
              {gif.info.delays.length > 3 && (
                <div>
                  <label htmlFor="cg-frames" className={label}>Frames</label>
                  <select id="cg-frames" className={field} value={step} onChange={(e) => change(() => setStep(Number(e.target.value)))}>
                    <option value={1}>Keep every frame</option>
                    <option value={2}>Keep every 2nd frame</option>
                    <option value={3}>Keep every 3rd frame</option>
                  </select>
                  <p className="mt-1 text-sm text-ink-muted">The speed stays the same, the movement gets less smooth.</p>
                </div>
              )}
              <div className="flex flex-col gap-3">
                {result && smaller > 0 ? (
                  <a href={result.url} download={`${baseName(file.name)}-small.gif`} className={primaryButton}>
                    <Download className="h-5 w-5" aria-hidden="true" /> Download GIF
                  </a>
                ) : (
                  <button type="button" onClick={() => void run()} className={primaryButton}>
                    <Minimize2 className="h-5 w-5" aria-hidden="true" /> Compress GIF
                  </button>
                )}
                <button type="button" onClick={reset} className={secondaryButton}>Another GIF</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
