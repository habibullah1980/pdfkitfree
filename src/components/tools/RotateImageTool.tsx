'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, FlipHorizontal2, FlipVertical2, Loader2, RotateCcw, RotateCw, Undo2 } from 'lucide-react';
import { baseName, decodeImage, formatBytes, type DecodedImage } from '@/lib/image-decode';
import { drawTurned, turnedSize, type Turn } from '@/lib/image-geometry';
import { IMAGE_ACCEPT, downloadBlob, looksLikeImage, resolveFormat, safeScale, saveCanvas, type SaveFormat } from '@/lib/image-save';
import { FileDrop, Notice, card, checkerboard, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const START: Turn = { quarters: 0, flipX: false, flipY: false, angle: 0 };

export function RotateImageTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<DecodedImage | null>(null);
  const [turn, setTurn] = useState<Turn>(START);
  const [format, setFormat] = useState<SaveFormat>('same');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => () => img?.close(), [img]);
  useEffect(() => {
    setSaved(null);
    if (canvasRef.current && img) drawTurned(canvasRef.current, img, turn, Math.min(1, 1100 / Math.max(img.width, img.height)), null);
  }, [img, turn]);

  const open = async ([f]: File[]) => {
    setError(null);
    if (!looksLikeImage(f)) {
      setError('This is not a picture. Choose a JPG, PNG, WebP or HEIC file.');
      return;
    }
    setBusy(true);
    try {
      const d = await decodeImage(f);
      setTurn(START);
      setFile(f);
      setImg(d);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  /** Turning a picture that is mirrored one way swaps the direction of the mirror. */
  const rotate = (by: 1 | 3) => setTurn((t) => ({ ...t, quarters: (t.quarters + (t.flipX !== t.flipY ? 4 - by : by)) % 4 }));

  const save = async () => {
    if (!img || !file) return;
    setBusy(true);
    setError(null);
    try {
      const type = resolveFormat(format, file);
      const size = turnedSize({ w: img.width, h: img.height }, turn);
      const canvas = document.createElement('canvas');
      drawTurned(canvas, img, turn, safeScale(size.w, size.h), type === 'jpg' ? '#ffffff' : null);
      const { blob, ext } = await saveCanvas(canvas, type);
      const text = `${canvas.width} × ${canvas.height} px, ${formatBytes(blob.size)}`;
      canvas.width = canvas.height = 0;
      downloadBlob(blob, `${baseName(file.name)}-rotated.${ext}`);
      setSaved(`Saved as ${ext.toUpperCase()}, ${text}.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const changed = turn.quarters !== 0 || turn.flipX || turn.flipY || turn.angle !== 0;
  const size = img ? turnedSize({ w: img.width, h: img.height }, turn) : null;

  return (
    <div className={card}>
      {!img && (
        <FileDrop icon={RotateCw} title="Choose an image to rotate or flip" hint="JPG, PNG, WebP or iPhone HEIC. It stays on your device." button="Select image" accept={IMAGE_ACCEPT} onFiles={(f) => void open(f)} />
      )}
      {!img && busy && <p className="mt-4 text-center font-bold text-ink" role="status">Opening your image…</p>}
      {error && <Notice>{error}</Notice>}

      {img && file && size && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 p-2" style={checkerboard}>
              <canvas ref={canvasRef} role="img" aria-label="Preview of the turned picture" className="block max-h-[65vh] max-w-full" />
            </div>
            <p className="mt-2 truncate text-sm text-ink-muted">
              {file.name}, {size.w} × {size.h} px
            </p>
          </div>

          <div className="space-y-6">
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">Rotate</legend>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => rotate(3)} className={secondaryButton}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Left
                </button>
                <button type="button" onClick={() => rotate(1)} className={secondaryButton}>
                  <RotateCw className="h-4 w-4" aria-hidden="true" /> Right
                </button>
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">Flip</legend>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" aria-pressed={turn.flipX} onClick={() => setTurn((t) => ({ ...t, flipX: !t.flipX }))} className={secondaryButton}>
                  <FlipVertical2 className="h-4 w-4" aria-hidden="true" /> Mirror
                </button>
                <button type="button" aria-pressed={turn.flipY} onClick={() => setTurn((t) => ({ ...t, flipY: !t.flipY }))} className={secondaryButton}>
                  <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" /> Vertical
                </button>
              </div>
            </fieldset>
            <div>
              <label htmlFor="rt-angle" className={label}>Straighten: {turn.angle}°</label>
              <input id="rt-angle" type="range" min={-45} max={45} step={0.5} value={turn.angle} onChange={(e) => setTurn((t) => ({ ...t, angle: Number(e.target.value) }))} className="w-full accent-brand-600" />
              <p className="mt-1 text-sm text-ink-muted">The edges are trimmed so no empty corners show.</p>
            </div>
            <div>
              <label htmlFor="rt-format" className={label}>Save as</label>
              <select id="rt-format" className={field} value={format} onChange={(e) => setFormat(e.target.value as SaveFormat)}>
                <option value="same">Same type as original</option>
                <option value="jpg">JPG</option>
                <option value="png">PNG</option>
                <option value="webp">WebP</option>
              </select>
            </div>
            <div className="flex flex-col gap-3">
              <button type="button" disabled={busy} onClick={() => void save()} className={primaryButton}>
                {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />} Download
              </button>
              <button type="button" disabled={busy || !changed} onClick={() => setTurn(START)} className={secondaryButton}>
                <Undo2 className="h-4 w-4" aria-hidden="true" /> Undo all changes
              </button>
              <button type="button" disabled={busy} onClick={() => { setImg(null); setFile(null); setError(null); }} className={secondaryButton}>
                Another image
              </button>
              <p className="min-h-[20px] text-sm font-semibold text-ink-soft" role="status">{saved}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
