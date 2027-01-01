'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clapperboard, Download, ImagePlus, Images, Trash2 } from 'lucide-react';
import { decodeImage, formatBytes } from '@/lib/image-decode';
import { GifWriter, placePicture } from '@/lib/gif';
import { makeCanvas, nextTick } from '@/lib/gif-canvas';
import { IMAGE_ACCEPT, looksLikeImage } from '@/lib/image-save';
import { FileDrop, Notice, Working, card, chip, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const MAX_PICTURES = 60;
/** Pictures are kept no larger than the largest GIF we make. */
const KEEP = 1000;
const WIDTHS = [320, 480, 640, 800, 1000];

interface Picture {
  id: number;
  name: string;
  canvas: HTMLCanvasElement;
  thumb: string;
}

let nextId = 1;

async function loadPicture(file: File): Promise<Picture> {
  const img = await decodeImage(file);
  try {
    const scale = Math.min(1, KEEP / Math.max(img.width, img.height));
    const { canvas, ctx } = makeCanvas(Math.max(1, Math.round(img.width * scale)), Math.max(1, Math.round(img.height * scale)));
    ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
    const small = Math.min(1, 200 / Math.max(canvas.width, canvas.height));
    const t = makeCanvas(Math.max(1, Math.round(canvas.width * small)), Math.max(1, Math.round(canvas.height * small)));
    t.ctx.drawImage(canvas, 0, 0, t.canvas.width, t.canvas.height);
    return { id: nextId++, name: file.name, canvas, thumb: t.canvas.toDataURL('image/png') };
  } finally {
    img.close();
  }
}

export function GifMakerTool() {
  const addRef = useRef<HTMLInputElement>(null);
  const [pictures, setPictures] = useState<Picture[]>([]);
  const [opening, setOpening] = useState(false);
  const [seconds, setSeconds] = useState(0.5);
  const [width, setWidth] = useState(480);
  const [fill, setFill] = useState(false);
  const [background, setBackground] = useState('#ffffff');
  const [forever, setForever] = useState(true);
  const [busy, setBusy] = useState(false);
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [result, setResult] = useState<{ url: string; size: number; width: number; height: number } | null>(null);
  const stop = useRef(false);

  useEffect(() => () => void (result && URL.revokeObjectURL(result.url)), [result]);
  useEffect(() => () => void (stop.current = true), []);
  useEffect(() => setResult(null), [pictures, seconds, width, fill, background, forever]);

  const add = async (files: File[]) => {
    setError(null);
    setNotice(null);
    setOpening(true);
    const room = MAX_PICTURES - pictures.length;
    const skipped: string[] = [];
    const added: Picture[] = [];
    for (const f of files.slice(0, room)) {
      try {
        if (!looksLikeImage(f)) throw new Error();
        added.push(await loadPicture(f));
      } catch {
        skipped.push(f.name);
      }
    }
    setPictures((all) => [...all, ...added]);
    const problems: string[] = [];
    if (skipped.length > 0) problems.push(`Not a picture we can open: ${skipped.join(', ')}.`);
    if (files.length > room) problems.push(`A GIF can have up to ${MAX_PICTURES} pictures here.`);
    setNotice(problems.join(' ') || null);
    setOpening(false);
  };

  const move = (from: number, by: -1 | 1) =>
    setPictures((all) => {
      const next = [...all];
      [next[from], next[from + by]] = [next[from + by], next[from]];
      return next;
    });

  const make = async () => {
    stop.current = false;
    setBusy(true);
    setError(null);
    setResult(null);
    setPercent(0);
    try {
      const first = pictures[0].canvas;
      // The first picture sets the shape. Very tall ones are limited in height.
      const scale = Math.min(width / first.width, (width * 2) / first.height);
      const w = Math.max(1, Math.round(first.width * scale));
      const h = Math.max(1, Math.round(first.height * scale));
      const { ctx } = makeCanvas(w, h);
      const writer = new GifWriter(w, h, { colors: 256, tolerance: 0, loops: forever ? 0 : null, transparent: false });
      for (let i = 0; i < pictures.length; i++) {
        const { canvas } = pictures[i];
        const at = placePicture(canvas.width, canvas.height, w, h, fill);
        ctx.fillStyle = background;
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(canvas, at.x, at.y, at.w, at.h);
        writer.add(ctx.getImageData(0, 0, w, h).data, Math.round(seconds * 100) * 10);
        setPercent(Math.round(((i + 1) / pictures.length) * 100));
        await nextTick();
        if (stop.current) return;
      }
      const bytes = writer.finish();
      setResult({ url: URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'image/gif' })), size: bytes.length, width: w, height: h });
    } catch (e) {
      setError((e as Error).message || 'The GIF could not be made.');
    } finally {
      setBusy(false);
    }
  };

  const smallButton = 'flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition hover:bg-brand-50 hover:text-brand-600 disabled:opacity-30';

  return (
    <div className={card}>
      {pictures.length === 0 && (
        <FileDrop icon={Images} title="Choose your pictures" hint="JPG, PNG, WebP or HEIC, 2 to 60 of them. They stay on your device." button="Select pictures" accept={IMAGE_ACCEPT} multiple onFiles={(f) => void add(f)} />
      )}
      {opening && <p className="mt-4 text-center font-bold text-ink" role="status">Opening your pictures…</p>}
      {error && <Notice>{error}</Notice>}
      {notice && <Notice warning>{notice}</Notice>}

      {pictures.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            {result && (
              <div className="mb-6">
                <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={result.url} alt="Your animated GIF" className="block max-h-[60vh] max-w-full" />
                </div>
                <p className="mt-4 flex items-start gap-2 rounded-2xl bg-teal-50 px-4 py-3 font-bold text-teal-900" role="status">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
                  Your GIF is ready: {formatBytes(result.size)}, {result.width} × {result.height} px.
                </p>
              </div>
            )}
            <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Pictures in the order they play">
              {pictures.map((p, i) => (
                <li key={p.id} className="rounded-2xl border border-slate-200 p-2">
                  <div className="flex h-28 items-center justify-center overflow-hidden rounded-xl bg-slate-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.thumb} alt={p.name} className="max-h-full max-w-full" />
                  </div>
                  <p className="mt-1 truncate px-1 text-sm text-ink-muted">
                    {i + 1}. {p.name}
                  </p>
                  <div className="flex justify-between">
                    <button type="button" disabled={busy || i === 0} aria-label={`Move picture ${i + 1} earlier`} onClick={() => move(i, -1)} className={smallButton}>
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" disabled={busy} aria-label={`Remove picture ${i + 1}`} onClick={() => setPictures((all) => all.filter((x) => x.id !== p.id))} className={smallButton}>
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button type="button" disabled={busy || i === pictures.length - 1} aria-label={`Move picture ${i + 1} later`} onClick={() => move(i, 1)} className={smallButton}>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
            <input
              ref={addRef}
              type="file"
              multiple
              accept={IMAGE_ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-label="Add more pictures"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                if (files.length > 0) void add(files);
              }}
            />
            <button type="button" disabled={busy || opening || pictures.length >= MAX_PICTURES} onClick={() => addRef.current?.click()} className={`${secondaryButton} mt-4`}>
              <ImagePlus className="h-4 w-4" aria-hidden="true" /> Add pictures
            </button>
          </div>

          {busy ? (
            <Working text={`Making the GIF, ${percent}%`} percent={percent} onStop={() => void (stop.current = true)} />
          ) : (
            <div className="space-y-6">
              <div>
                <label htmlFor="mk-time" className={label}>Time per picture: {seconds} s</label>
                <input id="mk-time" type="range" min={0.1} max={3} step={0.1} value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} className="w-full accent-brand-600" />
              </div>
              <div>
                <label htmlFor="mk-width" className={label}>Width</label>
                <select id="mk-width" className={field} value={width} onChange={(e) => setWidth(Number(e.target.value))}>
                  {WIDTHS.map((w) => (
                    <option key={w} value={w}>{w} px</option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-ink-muted">The first picture sets the shape.</p>
              </div>
              <fieldset>
                <legend className={label}>Pictures with another shape</legend>
                <div className="flex flex-wrap gap-2">
                  <button type="button" aria-pressed={!fill} onClick={() => setFill(false)} className={chip(!fill)}>Show whole</button>
                  <button type="button" aria-pressed={fill} onClick={() => setFill(true)} className={chip(fill)}>Fill and crop</button>
                </div>
              </fieldset>
              <div>
                <label htmlFor="mk-bg" className={label}>Background colour</label>
                <input id="mk-bg" type="color" value={background} onChange={(e) => setBackground(e.target.value)} className="h-11 w-20 cursor-pointer rounded-xl border-[1.5px] border-[#D9D7F2] bg-white p-1" />
              </div>
              <label className="flex min-h-[44px] items-center gap-3 font-bold text-ink">
                <input type="checkbox" checked={forever} onChange={(e) => setForever(e.target.checked)} className="h-5 w-5 accent-brand-600" /> Repeat forever
              </label>
              <div className="flex flex-col gap-3">
                {result ? (
                  <a href={result.url} download="animation.gif" className={primaryButton}>
                    <Download className="h-5 w-5" aria-hidden="true" /> Download GIF
                  </a>
                ) : (
                  <button type="button" disabled={pictures.length < 2 || opening} onClick={() => void make()} className={primaryButton}>
                    <Clapperboard className="h-5 w-5" aria-hidden="true" /> Make GIF
                  </button>
                )}
                {pictures.length < 2 && <p className="text-sm text-ink-muted">Add at least two pictures.</p>}
                <button type="button" onClick={() => { setPictures([]); setError(null); setNotice(null); }} className={secondaryButton}>Start again</button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
