'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Clapperboard, Download, Film } from 'lucide-react';
import { baseName, formatBytes } from '@/lib/image-decode';
import { videoSize, type GifInfo } from '@/lib/gif';
import { gifToMp4, openGif } from '@/lib/gif-canvas';
import { FileDrop, Notice, Working, card, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const MAX_SECONDS = 180;

export function GifToMp4Tool() {
  const [file, setFile] = useState<File | null>(null);
  const [gif, setGif] = useState<{ bytes: Uint8Array; info: GifInfo; url: string } | null>(null);
  const [repeat, setRepeat] = useState(1);
  const [background, setBackground] = useState('#ffffff');
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; size: number } | null>(null);
  const stop = useRef(false);

  useEffect(() => () => void (gif && URL.revokeObjectURL(gif.url)), [gif]);
  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result]);
  useEffect(() => () => void (stop.current = true), []);

  const open = async ([f]: File[]) => {
    setError(null);
    try {
      const opened = await openGif(f);
      if (opened.info.seconds > MAX_SECONDS) throw new Error('This GIF plays for more than 3 minutes, which is too long for this tool.');
      setFile(f);
      setRepeat(1);
      setGif({ ...opened, url: URL.createObjectURL(f) });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const size = gif ? videoSize(gif.info.width, gif.info.height) : null;

  const run = async () => {
    if (!gif || !size) return;
    stop.current = false;
    setBusy(true);
    setError(null);
    setResult(null);
    setPercent(0);
    try {
      const blob = await gifToMp4(gif.bytes, gif.info, { ...size, repeat, background }, setPercent, () => stop.current);
      if (blob) setResult({ url: URL.createObjectURL(blob), size: blob.size });
    } catch (e) {
      setError((e as Error).message || 'This GIF could not be converted.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={card}>
      {!gif && <FileDrop icon={Film} title="Choose a GIF" hint="Up to 100 MB and 3 minutes. It stays on your device." button="Select GIF" accept="image/gif,.gif" onFiles={(f) => void open(f)} />}
      {error && <Notice>{error}</Notice>}

      {gif && file && size && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            {result ? (
              <video src={result.url} controls autoPlay loop muted playsInline className="max-h-[60vh] w-full rounded-2xl bg-black" aria-label="Your MP4 video" />
            ) : (
              <div className="flex min-h-[220px] items-center justify-center rounded-2xl border border-slate-200 p-2" style={{ background }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={gif.url} alt="Your GIF" className="block max-h-[60vh] max-w-full" />
              </div>
            )}
            <p className="mt-2 break-words text-sm text-ink-muted">
              {file.name}: {gif.info.width} × {gif.info.height} px, {gif.info.seconds.toFixed(1)} s, {formatBytes(file.size)}
            </p>
            {result && (
              <p className="mt-4 flex items-start gap-2 rounded-2xl bg-teal-50 px-4 py-3 font-bold text-teal-900" role="status">
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                Your MP4 is ready: {formatBytes(result.size)}, {size.width} × {size.height} px, {(gif.info.seconds * repeat).toFixed(1)} s.
              </p>
            )}
          </div>

          {busy ? (
            <Working text={`Making the video, ${percent}%`} percent={percent} onStop={() => void (stop.current = true)} />
          ) : (
            <div className="space-y-6">
              <div>
                <label htmlFor="gm-repeat" className={label}>Play the GIF</label>
                <select
                  id="gm-repeat"
                  className={field}
                  value={repeat}
                  onChange={(e) => {
                    setRepeat(Number(e.target.value));
                    setResult(null);
                  }}
                >
                  {[1, 2, 3, 5, 10]
                    .filter((n) => n === 1 || gif.info.seconds * n <= MAX_SECONDS)
                    .map((n) => (
                      <option key={n} value={n}>
                        {n === 1 ? 'Once' : `${n} times`} ({(gif.info.seconds * n).toFixed(1)} s)
                      </option>
                    ))}
                </select>
                <p className="mt-1 text-sm text-ink-muted">A video does not repeat by itself everywhere. Some apps want at least 3 seconds.</p>
              </div>
              <div>
                <label htmlFor="gm-bg" className={label}>Colour behind see-through parts</label>
                <input
                  id="gm-bg"
                  type="color"
                  value={background}
                  onChange={(e) => {
                    setBackground(e.target.value);
                    setResult(null);
                  }}
                  className="h-11 w-20 cursor-pointer rounded-xl border-[1.5px] border-[#D9D7F2] bg-white p-1"
                />
              </div>
              <div className="flex flex-col gap-3">
                {result ? (
                  <a href={result.url} download={`${baseName(file.name)}.mp4`} className={primaryButton}>
                    <Download className="h-5 w-5" aria-hidden="true" /> Download MP4
                  </a>
                ) : (
                  <button type="button" onClick={() => void run()} className={primaryButton}>
                    <Clapperboard className="h-5 w-5" aria-hidden="true" /> Convert to MP4
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setGif(null);
                    setFile(null);
                    setResult(null);
                    setError(null);
                  }}
                  className={secondaryButton}
                >
                  Another GIF
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
