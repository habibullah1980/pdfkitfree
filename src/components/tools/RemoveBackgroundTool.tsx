'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Eraser, ImageIcon, Loader2, Paintbrush, RotateCcw, Undo2 } from 'lucide-react';
import { baseName, decodeImage, type DecodedImage } from '@/lib/image-decode';
import { IMAGE_ACCEPT, downloadBlob, looksLikeImage, safeScale, saveCanvas } from '@/lib/image-save';
import { findSubject } from '@/lib/remove-background';
import { FileDrop, Notice, card, checkerboard, chip, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const BACKGROUNDS = [
  { value: '', label: 'Transparent' },
  { value: '#ffffff', label: 'White' },
  { value: '#000000', label: 'Black' },
  { value: '#e5e7eb', label: 'Grey' },
  { value: '#3b82f6', label: 'Blue' },
];
const PREVIEW_SIDE = 1100;
const MAX_UNDO = 12;

/** Puts the subject on a canvas: photo, cut out by the mask, over the chosen colour. */
function compose(canvas: HTMLCanvasElement, img: DecodedImage, mask: HTMLCanvasElement, scale: number, background: string) {
  canvas.width = Math.max(1, Math.round(img.width * scale));
  canvas.height = Math.max(1, Math.round(img.height * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser blocked image editing.');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.drawImage(mask, 0, 0, canvas.width, canvas.height);
  if (background) {
    ctx.globalCompositeOperation = 'destination-over';
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.globalCompositeOperation = 'source-over';
}

export function RemoveBackgroundTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const undoRef = useRef<ImageData[]>([]);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);
  const job = useRef(0);
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<DecodedImage | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [background, setBackground] = useState('');
  const [brush, setBrush] = useState<'erase' | 'restore' | null>(null);
  const [brushSize, setBrushSize] = useState(6);
  const [undoCount, setUndoCount] = useState(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => () => img?.close(), [img]);
  useEffect(() => () => void job.current++, []);

  const draw = useCallback(() => {
    if (canvasRef.current && img && maskRef.current) {
      compose(canvasRef.current, img, maskRef.current, Math.min(1, PREVIEW_SIDE / Math.max(img.width, img.height)), background);
    }
  }, [img, background]);
  useEffect(() => {
    if (ready) draw();
  }, [ready, draw]);

  const reset = () => {
    job.current++;
    setFile(null);
    setImg(null);
    setReady(false);
    setError(null);
    setBrush(null);
    maskRef.current = null;
    undoRef.current = [];
    setUndoCount(0);
  };

  const open = async ([f]: File[]) => {
    reset();
    if (!looksLikeImage(f)) {
      setError('This is not a picture. Choose a JPG, PNG, WebP or HEIC file.');
      return;
    }
    const mine = ++job.current;
    setFile(f);
    try {
      const decoded = await decodeImage(f);
      if (mine !== job.current) return decoded.close();
      setImg(decoded);
      const mask = await findSubject(decoded);
      if (mine !== job.current) return;
      maskRef.current = mask;
      setReady(true);
    } catch (e) {
      if (mine !== job.current) return;
      reset();
      setError((e as Error).message);
    }
  };

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const mask = maskRef.current!;
    return { x: ((e.clientX - box.left) / box.width) * mask.width, y: ((e.clientY - box.top) / box.height) * mask.height };
  };
  const paint = (to: { x: number; y: number }) => {
    const mask = maskRef.current;
    const ctx = mask?.getContext('2d');
    if (!mask || !ctx) return;
    const from = lastPoint.current ?? to;
    ctx.globalCompositeOperation = brush === 'erase' ? 'destination-out' : 'source-over';
    ctx.strokeStyle = '#000';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = (Math.max(mask.width, mask.height) * brushSize) / 100;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x + 0.01, to.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    lastPoint.current = to;
    draw();
  };
  const startStroke = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const mask = maskRef.current;
    if (!brush || !mask || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    undoRef.current = [...undoRef.current, mask.getContext('2d')!.getImageData(0, 0, mask.width, mask.height)].slice(-MAX_UNDO);
    setUndoCount(undoRef.current.length);
    lastPoint.current = null;
    paint(point(e));
  };
  const undo = () => {
    const last = undoRef.current.pop();
    if (last && maskRef.current) maskRef.current.getContext('2d')!.putImageData(last, 0, 0);
    setUndoCount(undoRef.current.length);
    draw();
  };

  const save = async (format: 'png' | 'jpg') => {
    if (!file || !img || !maskRef.current) return;
    setSaving(true);
    setError(null);
    try {
      const canvas = document.createElement('canvas');
      compose(canvas, img, maskRef.current, safeScale(img.width, img.height), format === 'jpg' ? background || '#ffffff' : background);
      const { blob, ext } = await saveCanvas(canvas, format);
      canvas.width = canvas.height = 0;
      downloadBlob(blob, `${baseName(file.name)}-no-background.${ext}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={card}>
      {!file && (
        <FileDrop icon={ImageIcon} title="Choose a photo" hint="JPG, PNG, WebP or iPhone HEIC. It stays on your device." button="Select image" accept={IMAGE_ACCEPT} onFiles={(f) => void open(f)} />
      )}
      {error && <Notice>{error}</Notice>}

      {file && !ready && (
        <div className="flex flex-col items-center py-16 text-center" role="status">
          <Loader2 className="h-9 w-9 animate-spin text-brand-600" aria-hidden="true" />
          <p className="mt-3 font-bold text-ink">Finding the subject…</p>
          <p className="mt-1 max-w-sm text-sm text-ink-muted">The first picture takes longer, because your browser downloads the tool once (about 9 MB).</p>
        </div>
      )}

      {file && img && ready && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="flex justify-center rounded-2xl border border-slate-200 p-2" style={checkerboard}>
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Your picture without its background"
                onPointerDown={startStroke}
                onPointerMove={(e) => brush && lastPoint.current && e.currentTarget.hasPointerCapture(e.pointerId) && paint(point(e))}
                onPointerUp={() => (lastPoint.current = null)}
                onPointerCancel={() => (lastPoint.current = null)}
                className={`block max-h-[70vh] max-w-full ${brush ? 'cursor-crosshair touch-none' : ''}`}
              />
            </div>
            <p className="mt-2 truncate text-sm text-ink-muted">
              {file.name}, {img.width} × {img.height} px
            </p>
          </div>

          <div className="space-y-6">
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">New background</legend>
              <div className="flex flex-wrap gap-2">
                {BACKGROUNDS.map((b) => (
                  <button key={b.label} type="button" aria-pressed={background === b.value} onClick={() => setBackground(b.value)} className={chip(background === b.value)}>
                    <span className="h-4 w-4 rounded-full border border-slate-300" style={b.value ? { backgroundColor: b.value } : { ...checkerboard, backgroundSize: '8px 8px' }} aria-hidden="true" />
                    {b.label}
                  </button>
                ))}
                <label className={`${chip(Boolean(background) && !BACKGROUNDS.some((b) => b.value === background))} cursor-pointer`}>
                  <input type="color" value={background || '#ffd166'} onChange={(e) => setBackground(e.target.value)} className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent p-0" />
                  Other colour
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">Fix the edges by hand</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={brush === 'erase'} onClick={() => setBrush(brush === 'erase' ? null : 'erase')} className={chip(brush === 'erase')}>
                  <Eraser className="h-4 w-4" aria-hidden="true" /> Erase
                </button>
                <button type="button" aria-pressed={brush === 'restore'} onClick={() => setBrush(brush === 'restore' ? null : 'restore')} className={chip(brush === 'restore')}>
                  <Paintbrush className="h-4 w-4" aria-hidden="true" /> Bring back
                </button>
                <button type="button" disabled={undoCount === 0} onClick={undo} className={chip(false)}>
                  <Undo2 className="h-4 w-4" aria-hidden="true" /> Undo
                </button>
              </div>
              {brush && (
                <>
                  <label htmlFor="rb-size" className="mb-1 mt-4 block text-sm font-bold text-ink">Brush size</label>
                  <input id="rb-size" type="range" min={1} max={20} value={brushSize} onChange={(e) => setBrushSize(Number(e.target.value))} className="w-full accent-brand-600" />
                  <p className="mt-1 text-sm text-ink-muted">Paint over the picture to {brush === 'erase' ? 'remove what should go' : 'bring back what is missing'}.</p>
                </>
              )}
            </fieldset>

            <div className="flex flex-col gap-3">
              <button type="button" disabled={saving} onClick={() => void save('png')} className={primaryButton}>
                {saving ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />} Download PNG
              </button>
              {background && (
                <button type="button" disabled={saving} onClick={() => void save('jpg')} className={secondaryButton}>
                  <Download className="h-4 w-4" aria-hidden="true" /> Download JPG
                </button>
              )}
              <button type="button" disabled={saving} onClick={reset} className={secondaryButton}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Another image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
