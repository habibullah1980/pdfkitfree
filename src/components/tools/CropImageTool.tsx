'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Crop, Download, Loader2, RotateCcw } from 'lucide-react';
import { baseName, decodeImage, formatBytes, type DecodedImage } from '@/lib/image-decode';
import { fitRatio, moveRect, resizeRect, roundRect, type Handle, type Rect } from '@/lib/image-geometry';
import { IMAGE_ACCEPT, downloadBlob, looksLikeImage, resolveFormat, safeScale, saveCanvas, type SaveFormat } from '@/lib/image-save';
import { FileDrop, Notice, card, chip, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const SHAPES: { id: string; label: string; ratio: number | null; round?: boolean }[] = [
  { id: 'free', label: 'Free', ratio: null },
  { id: 'square', label: 'Square', ratio: 1 },
  { id: 'circle', label: 'Circle', ratio: 1, round: true },
  { id: '4-5', label: '4:5', ratio: 4 / 5 },
  { id: '4-3', label: '4:3', ratio: 4 / 3 },
  { id: '3-2', label: '3:2', ratio: 3 / 2 },
  { id: '16-9', label: '16:9', ratio: 16 / 9 },
  { id: '9-16', label: '9:16', ratio: 9 / 16 },
  { id: 'passport', label: 'Passport 35 × 45', ratio: 35 / 45 },
];

const HANDLES: { id: Handle; position: string; cursor: string }[] = [
  { id: 'nw', position: 'left-0 top-0', cursor: 'nwse-resize' },
  { id: 'n', position: 'left-1/2 top-0', cursor: 'ns-resize' },
  { id: 'ne', position: 'left-full top-0', cursor: 'nesw-resize' },
  { id: 'e', position: 'left-full top-1/2', cursor: 'ew-resize' },
  { id: 'se', position: 'left-full top-full', cursor: 'nwse-resize' },
  { id: 's', position: 'left-1/2 top-full', cursor: 'ns-resize' },
  { id: 'sw', position: 'left-0 top-full', cursor: 'nesw-resize' },
  { id: 'w', position: 'left-0 top-1/2', cursor: 'ew-resize' },
];

/** A number box that lets people clear it and type; the crop changes when the number is complete. */
function PixelInput({ id, name, value, onCommit }: { id: string; name: string; value: number; onCommit: (n: number) => void }) {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const commit = () => {
    const n = parseInt(text, 10);
    if (Number.isFinite(n)) onCommit(n);
    setText(String(value));
  };
  return (
    <div>
      <label htmlFor={id} className={label}>{name}</label>
      <input id={id} inputMode="numeric" className={field} value={text} onChange={(e) => setText(e.target.value.replace(/\D/g, '').slice(0, 5))} onBlur={commit} onKeyDown={(e) => e.key === 'Enter' && commit()} />
    </div>
  );
}

export function CropImageTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: Handle | 'move'; x: number; y: number; rect: Rect } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [img, setImg] = useState<DecodedImage | null>(null);
  const [rect, setRect] = useState<Rect>({ x: 0, y: 0, w: 1, h: 1 });
  const [shapeId, setShapeId] = useState('free');
  const [format, setFormat] = useState<SaveFormat>('same');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const shape = SHAPES.find((s) => s.id === shapeId) ?? SHAPES[0];
  const bounds = { w: img?.width ?? 1, h: img?.height ?? 1 };
  const out = roundRect(rect, bounds);

  useEffect(() => () => img?.close(), [img]);
  useEffect(() => setSaved(null), [rect, shapeId, format]);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !img) return;
    const scale = Math.min(1, 1200 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    canvas.getContext('2d')?.drawImage(img.source, 0, 0, canvas.width, canvas.height);
  }, [img]);

  const open = async ([f]: File[]) => {
    setError(null);
    if (!looksLikeImage(f)) {
      setError('This is not a picture. Choose a JPG, PNG, WebP or HEIC file.');
      return;
    }
    setBusy(true);
    try {
      const d = await decodeImage(f);
      setShapeId('free');
      setRect({ x: d.width * 0.1, y: d.height * 0.1, w: d.width * 0.8, h: d.height * 0.8 });
      setFile(f);
      setImg(d);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const reset = () => {
    setFile(null);
    setImg(null);
    setError(null);
  };

  const start = (handle: Handle | 'move') => (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { handle, x: e.clientX, y: e.clientY, rect };
  };
  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    const box = frameRef.current?.getBoundingClientRect();
    if (!d || !box) return;
    const dx = ((e.clientX - d.x) / box.width) * bounds.w;
    const dy = ((e.clientY - d.y) / box.height) * bounds.h;
    setRect(d.handle === 'move' ? moveRect(d.rect, dx, dy, bounds) : resizeRect(d.rect, d.handle, dx, dy, bounds, shape.ratio));
  };
  const end = () => (drag.current = null);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 1;
    const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const d = by[e.key];
    if (!d) return;
    e.preventDefault();
    setRect(moveRect(rect, d[0], d[1], bounds));
  };

  const pickShape = (id: string) => {
    const next = SHAPES.find((s) => s.id === id) ?? SHAPES[0];
    setShapeId(id);
    if (next.ratio) setRect(fitRatio(rect, next.ratio, bounds));
  };
  const setSize = (side: 'w' | 'h', n: number) =>
    setRect(resizeRect(out, side === 'w' ? 'e' : 's', side === 'w' ? n - out.w : 0, side === 'h' ? n - out.h : 0, bounds, shape.ratio, 1));

  const crop = async () => {
    if (!img || !file) return;
    setBusy(true);
    setError(null);
    try {
      const type = shape.round ? 'png' : resolveFormat(format, file);
      const scale = safeScale(out.w, out.h);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(out.w * scale);
      canvas.height = Math.round(out.h * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Your browser blocked image editing.');
      if (type === 'jpg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      if (shape.round) {
        ctx.beginPath();
        ctx.ellipse(canvas.width / 2, canvas.height / 2, canvas.width / 2, canvas.height / 2, 0, 0, Math.PI * 2);
        ctx.clip();
      }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img.source, out.x, out.y, out.w, out.h, 0, 0, canvas.width, canvas.height);
      const { blob, ext } = await saveCanvas(canvas, type);
      const size = `${canvas.width} × ${canvas.height} px, ${formatBytes(blob.size)}`;
      canvas.width = canvas.height = 0;
      downloadBlob(blob, `${baseName(file.name)}-cropped.${ext}`);
      setSaved(`Saved as ${ext.toUpperCase()}, ${size}.`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <div className={card}>
      {!img && (
        <FileDrop icon={Crop} title="Choose an image to crop" hint="JPG, PNG, WebP or iPhone HEIC. It stays on your device." button="Select image" accept={IMAGE_ACCEPT} onFiles={(f) => void open(f)} />
      )}
      {!img && busy && <p className="mt-4 text-center font-bold text-ink" role="status">Opening your image…</p>}
      {error && <Notice>{error}</Notice>}

      {img && file && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <div className="flex justify-center rounded-2xl bg-slate-100 p-4">
              <div ref={frameRef} className="relative select-none overflow-visible">
                <canvas ref={canvasRef} role="img" aria-label={file.name} className="block max-h-[65vh] max-w-full" />
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  {/* The huge shadow darkens everything outside the box. */}
                  <div
                    className={`absolute shadow-[0_0_0_9999px_rgba(15,14,40,.55)] ${shape.round ? 'rounded-full' : ''}`}
                    style={{ left: pct(rect.x, bounds.w), top: pct(rect.y, bounds.h), width: pct(rect.w, bounds.w), height: pct(rect.h, bounds.h) }}
                  />
                </div>
                <div
                  role="group"
                  tabIndex={0}
                  aria-label={`Crop area, ${out.w} by ${out.h} pixels. Use the arrow keys to move it.`}
                  onKeyDown={onKeyDown}
                  onPointerDown={start('move')}
                  onPointerMove={move}
                  onPointerUp={end}
                  onPointerCancel={end}
                  className="absolute cursor-move touch-none border-2 border-white outline-none ring-1 ring-black/40 focus-visible:ring-4 focus-visible:ring-brand-600"
                  style={{ left: pct(rect.x, bounds.w), top: pct(rect.y, bounds.h), width: pct(rect.w, bounds.w), height: pct(rect.h, bounds.h) }}
                >
                  {HANDLES.map((h) => (
                    <span
                      key={h.id}
                      data-handle={h.id}
                      onPointerDown={start(h.id)}
                      onPointerMove={move}
                      onPointerUp={end}
                      onPointerCancel={end}
                      style={{ cursor: h.cursor }}
                      className={`absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center ${h.position}`}
                    >
                      <span className="h-3.5 w-3.5 rounded-full border-2 border-brand-600 bg-[#fff]" />
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <p className="mt-2 truncate text-sm text-ink-muted">
              {file.name}, {img.width} × {img.height} px
            </p>
          </div>

          <div className="space-y-6">
            <fieldset>
              <legend className="mb-2 text-sm font-bold text-ink">Shape</legend>
              <div className="flex flex-wrap gap-2">
                {SHAPES.map((s) => (
                  <button key={s.id} type="button" aria-pressed={shapeId === s.id} onClick={() => pickShape(s.id)} className={chip(shapeId === s.id)}>
                    {s.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <div className="grid grid-cols-2 gap-3">
              <PixelInput id="cr-w" name="Width (px)" value={out.w} onCommit={(n) => setSize('w', n)} />
              <PixelInput id="cr-h" name="Height (px)" value={out.h} onCommit={(n) => setSize('h', n)} />
              <PixelInput id="cr-x" name="From left" value={out.x} onCommit={(n) => setRect(moveRect(out, n - out.x, 0, bounds))} />
              <PixelInput id="cr-y" name="From top" value={out.y} onCommit={(n) => setRect(moveRect(out, 0, n - out.y, bounds))} />
            </div>
            {shape.round ? (
              <p className="text-sm text-ink-muted">A circle is saved as PNG, so the corners stay transparent.</p>
            ) : (
              <div>
                <label htmlFor="cr-format" className={label}>Save as</label>
                <select id="cr-format" className={field} value={format} onChange={(e) => setFormat(e.target.value as SaveFormat)}>
                  <option value="same">Same type as original</option>
                  <option value="jpg">JPG</option>
                  <option value="png">PNG</option>
                  <option value="webp">WebP</option>
                </select>
              </div>
            )}
            <div className="flex flex-col gap-3">
              <button type="button" disabled={busy} onClick={() => void crop()} className={primaryButton}>
                {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />} Crop and download
              </button>
              <button type="button" disabled={busy} onClick={reset} className={secondaryButton}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Another image
              </button>
              <p className="min-h-[20px] text-sm font-semibold text-ink-soft" role="status">{saved}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
