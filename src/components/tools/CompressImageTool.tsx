'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Download, ImageIcon, Loader2, Plus, RotateCcw, TriangleAlert, Upload, X } from 'lucide-react';
import { formatBytes, isHeicFile } from '@/lib/image-decode';
import {
  LEVELS,
  compressImage,
  isSupportedImage,
  uniqueNames,
  type CompressFormat,
  type CompressLevel,
  type CompressedImage,
} from '@/lib/image-compress';
import { ProLimitHint } from '@/components/ProLimitHint';
import { getPlan } from '@/lib/plans';
import { usePlanLimits } from '@/lib/use-plan-limits';

const ACCEPT = 'image/jpeg,image/png,image/webp,.heic,.heif,image/heic,image/heif';
const field =
  'w-full rounded-xl border-[1.5px] border-[#D9D7F2] bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-brand-600';

type Result = CompressedImage & { url: string };

interface Item {
  id: number;
  file: File;
  result?: Result;
  error?: string;
}

function savedText(before: number, after: number) {
  const pct = Math.round((1 - after / before) * 100);
  return pct > 0 ? `${pct}% smaller` : pct < 0 ? `${-pct}% larger` : 'Same size';
}

/** Compresses many images at once by lowering quality, colours or pixels. Nothing is uploaded. */
export function CompressImageTool() {
  const { limits, isFree } = usePlanLimits();
  const maxFiles = limits.imagesPerBatch;
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const itemsRef = useRef<Item[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [level, setLevel] = useState<CompressLevel>('balanced');
  const [format, setFormat] = useState<CompressFormat>('same');
  const [maxSide, setMaxSide] = useState('');
  const [progress, setProgress] = useState<string | null>(null);
  const [zipping, setZipping] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [hitLimit, setHitLimit] = useState(false);
  const [drag, setDrag] = useState(false);

  itemsRef.current = items;
  useEffect(() => () => itemsRef.current.forEach((i) => i.result && URL.revokeObjectURL(i.result.url)), []);

  const busy = progress !== null;
  const done = items.flatMap((i) => (i.result ? [{ ...i, result: i.result }] : []));

  /** Results belong to the settings they were made with, so a change clears them. */
  const clearResults = (list: Item[]) => {
    list.forEach((i) => i.result && URL.revokeObjectURL(i.result.url));
    return list.map(({ id, file }) => ({ id, file }));
  };
  const change = (apply: () => void) => {
    apply();
    setItems(clearResults(items));
  };

  const add = (files: FileList | null) => {
    if (!files || files.length === 0 || busy) return;
    const all = Array.from(files);
    const good = all.filter(isSupportedImage);
    const room = maxFiles - items.length;
    const messages: string[] = [];
    if (good.length < all.length) messages.push('Some files were skipped. This tool takes JPG, PNG, WebP and HEIC pictures.');
    if (good.length > room) messages.push(`You can compress up to ${maxFiles} pictures at a time.`);
    setNotice(messages.join(' ') || null);
    setHitLimit(good.length > room);
    setItems([...items, ...good.slice(0, room).map((file) => ({ id: nextId.current++, file }))]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const remove = (item: Item) => {
    if (item.result) URL.revokeObjectURL(item.result.url);
    setItems(items.filter((i) => i.id !== item.id));
  };

  const reset = () => {
    clearResults(items);
    setItems([]);
    setNotice(null);
    setHitLimit(false);
  };

  const run = async () => {
    const queue = clearResults(items);
    setItems(queue);
    setNotice(null);
    const side = parseInt(maxSide, 10);
    // One at a time: several full-size photos in memory at once can crash a phone browser.
    for (let n = 0; n < queue.length; n++) {
      const { id, file } = queue[n];
      setProgress(`Compressing ${n + 1} of ${queue.length}…`);
      await new Promise((r) => setTimeout(r)); // Lets the page show the progress.
      let update: Partial<Item>;
      try {
        const r = await compressImage(file, { level, format, maxSide: side > 0 ? side : null });
        update = { result: { ...r, url: URL.createObjectURL(r.blob) } };
      } catch (e) {
        update = { error: (e as Error).message || 'This picture could not be compressed.' };
      }
      setItems((list) => list.map((i) => (i.id === id ? { ...i, ...update } : i)));
    }
    setProgress(null);
  };

  const downloadAll = async () => {
    setZipping(true);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const names = uniqueNames(done.map((i) => i.result.name));
      done.forEach((i, n) => zip.file(names[n], i.result.blob));
      const url = URL.createObjectURL(await zip.generateAsync({ type: 'blob' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'compressed-images.zip';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch {
      setNotice('The ZIP could not be made. Download the pictures one by one instead.');
    } finally {
      setZipping(false);
    }
  };

  const before = done.reduce((sum, i) => sum + i.file.size, 0);
  const after = done.reduce((sum, i) => sum + i.result.blob.size, 0);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        add(e.dataTransfer.files);
      }}
      className="rounded-[28px] border-[1.5px] border-[#ECEBF8] bg-white p-5 shadow-sm sm:p-8"
    >
      <input ref={inputRef} type="file" multiple accept={ACCEPT} className="sr-only" tabIndex={-1} onChange={(e) => add(e.target.files)} aria-label="Choose images" />

      {items.length === 0 && (
        <div className={`flex flex-col items-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition ${drag ? 'border-brand-600 bg-brand-50' : 'border-[#D9D7F2]'}`}>
          <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#ECEBF8] bg-white shadow-sm">
            <ImageIcon className="h-7 w-7 text-brand-600" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-xl font-bold text-ink">Choose images to compress</h2>
          <p className="mt-1 text-sm text-ink-muted">JPG, PNG, WebP or iPhone HEIC, up to {maxFiles} at once. They stay on your device.</p>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700"
          >
            <Upload className="h-5 w-5" aria-hidden="true" /> Select images
          </button>
        </div>
      )}

      {notice && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900" role="alert">
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
          <p className="font-bold">{notice}</p>
        </div>
      )}
      <ProLimitHint show={isFree && hitLimit}>Pro takes up to {getPlan('pro').limits.imagesPerBatch} pictures at once.</ProLimitHint>

      {items.length > 0 && (
        <>
          <fieldset disabled={busy} className="disabled:opacity-60">
            <legend className="text-sm font-bold text-ink">How small?</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {(Object.keys(LEVELS) as CompressLevel[]).map((id) => (
                <label
                  key={id}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-[1.5px] p-4 transition ${level === id ? 'border-brand-600 bg-brand-50' : 'border-[#D9D7F2] hover:border-brand-600'}`}
                >
                  <input type="radio" name="ci-level" checked={level === id} onChange={() => change(() => setLevel(id))} className="mt-1 accent-brand-600" />
                  <span>
                    <span className="block font-bold text-ink">{LEVELS[id].label}</span>
                    <span className="block text-sm text-ink-muted">{LEVELS[id].hint}</span>
                  </span>
                </label>
              ))}
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ci-format" className="mb-1.5 block text-sm font-bold text-ink">Save as</label>
                <select id="ci-format" className={field} value={format} onChange={(e) => change(() => setFormat(e.target.value as CompressFormat))}>
                  <option value="same">Same type (HEIC becomes JPG)</option>
                  <option value="jpg">JPG</option>
                  <option value="webp">WebP</option>
                  <option value="png">PNG</option>
                </select>
              </div>
              <div>
                <label htmlFor="ci-side" className="mb-1.5 block text-sm font-bold text-ink">Longest side in pixels (optional)</label>
                <input
                  id="ci-side"
                  inputMode="numeric"
                  placeholder="Keep as it is, or type 1920"
                  className={field}
                  value={maxSide}
                  onChange={(e) => change(() => setMaxSide(e.target.value.replace(/\D/g, '').slice(0, 5)))}
                />
              </div>
            </div>
          </fieldset>

          <ul className="mt-6 divide-y divide-slate-100 rounded-2xl border-[1.5px] border-[#ECEBF8]">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-3 sm:p-4">
                <Thumb item={item} />
                <div className="min-w-0 flex-1 basis-40">
                  <p className="truncate font-bold text-ink">{item.file.name}</p>
                  {item.error ? (
                    <p className="text-sm font-semibold text-red-700">{item.error}</p>
                  ) : item.result ? (
                    <p className="text-sm text-ink-muted">
                      {item.result.keptOriginal ? (
                        `${formatBytes(item.file.size)}. Already small, so your original is kept.`
                      ) : (
                        <>
                          {formatBytes(item.file.size)} → <strong className="text-ink">{formatBytes(item.result.blob.size)}</strong>, {savedText(item.file.size, item.result.blob.size)},{' '}
                          {item.result.width} × {item.result.height} px
                        </>
                      )}
                    </p>
                  ) : (
                    <p className="text-sm text-ink-muted">{formatBytes(item.file.size)}</p>
                  )}
                </div>
                {item.result ? (
                  <a
                    href={item.result.url}
                    download={item.result.name}
                    aria-label={`Download ${item.result.name}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-4 text-sm font-bold text-brand-600 transition hover:border-brand-600"
                  >
                    <Download className="h-4 w-4" aria-hidden="true" /> Download
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(item)}
                    aria-label={`Remove ${item.file.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-ink-muted transition hover:bg-slate-100 hover:text-red-600 disabled:opacity-40"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>

          <p className="mt-4 min-h-[24px] font-semibold text-ink-soft" role="status">
            {progress ?? (done.length > 0 ? `${formatBytes(before)} → ${formatBytes(after)} in total, ${savedText(before, after)}` : '')}
          </p>

          <div className="mt-3 flex flex-wrap gap-3">
            {done.length === 0 || busy ? (
              <button
                type="button"
                onClick={() => void run()}
                disabled={busy}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {busy && <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />}
                Compress {items.length === 1 ? 'image' : `${items.length} images`}
              </button>
            ) : (
              done.length > 1 && (
                <button
                  type="button"
                  onClick={() => void downloadAll()}
                  disabled={zipping}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:opacity-50"
                >
                  {zipping ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <Download className="h-5 w-5" aria-hidden="true" />}
                  Download all (ZIP)
                </button>
              )
            )}
            {done.length === 0 && (
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-5 font-bold text-ink transition hover:border-brand-600 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" aria-hidden="true" /> Add more
              </button>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={reset}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-5 font-bold text-ink transition hover:border-brand-600 disabled:opacity-50"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
            </button>
          </div>
          {done.length > 0 && (
            <p className="mt-4 text-sm text-ink-muted">
              Need a set size for a form?{' '}
              <Link href="/compress-image-to/100kb" className="font-bold text-brand-600 hover:underline">
                Compress to an exact KB limit
              </Link>
            </p>
          )}
        </>
      )}
    </div>
  );
}

function Thumb({ item }: { item: Item }) {
  const [url, setUrl] = useState<string | null>(null);
  const { file, result } = item;
  // Most browsers cannot show HEIC, so those wait for the compressed copy.
  const source = result?.blob ?? (isHeicFile(file) ? null : file);
  useEffect(() => {
    if (!source) return;
    const next = URL.createObjectURL(source);
    setUrl(next);
    return () => {
      URL.revokeObjectURL(next);
      setUrl(null);
    };
  }, [source]);
  return (
    <span className="flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-xl bg-slate-50">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="h-full w-full object-cover" />
      ) : (
        <ImageIcon className="h-6 w-6 text-ink-muted" aria-hidden="true" />
      )}
    </span>
  );
}
