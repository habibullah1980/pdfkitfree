'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Loader2, Plus, RotateCcw, ScanText, X } from 'lucide-react';
import { baseName, decodeImage } from '@/lib/image-decode';
import { IMAGE_ACCEPT, downloadBlob, looksLikeImage } from '@/lib/image-save';
import { OCR_LANGUAGES, RTL_LANGUAGES, type OcrLanguage } from '@/lib/ocr-languages';
import { createOcrWorker, type OcrWorker } from '@/lib/ocr-worker';
import { ProLimitHint } from '@/components/ProLimitHint';
import { getPlan } from '@/lib/plans';
import { usePlanLimits } from '@/lib/use-plan-limits';
import { FileDrop, Notice, card, field, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const MAX_SIDE = 4000;

interface Item {
  id: number;
  file: File;
  text?: string;
  confidence?: number;
  error?: string;
}

/** The picture on white, in a size the engine reads well: small screenshots are enlarged. */
async function prepare(file: File): Promise<HTMLCanvasElement> {
  const img = await decodeImage(file);
  try {
    const long = Math.max(img.width, img.height);
    const scale = Math.min(MAX_SIDE / long, long < 1600 ? 2.5 : 1);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Your browser blocked image editing.');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.source, 0, 0, canvas.width, canvas.height);
    return canvas;
  } finally {
    img.close();
  }
}

/** Reads the text in photos and screenshots. Everything runs in the browser. */
export function ImageToTextTool() {
  const { limits, isFree } = usePlanLimits();
  const maxFiles = limits.ocrImagesPerBatch;
  const nextId = useRef(1);
  const addRef = useRef<HTMLInputElement>(null);
  const cancelled = useRef(false);
  const [items, setItems] = useState<Item[]>([]);
  const [language, setLanguage] = useState<OcrLanguage>('eng');
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hitLimit, setHitLimit] = useState(false);
  const [copied, setCopied] = useState(false);
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    cancelled.current = false;
    return () => {
      cancelled.current = true;
    };
  }, []);

  const busy = progress !== null;

  const add = useCallback((files: File[]) => {
    const good = files.filter(looksLikeImage);
    setError(good.length < files.length ? 'Some files are not pictures and were skipped. For a scanned PDF, use OCR PDF.' : null);
    if (good.length === 0) return;
    setText(null);
    setItems((list) => {
      const next = [...list.map(({ id, file }) => ({ id, file })), ...good.map((file) => ({ id: nextId.current++, file }))];
      setHitLimit(next.length > maxFiles);
      if (next.length > maxFiles) setError(`You can read up to ${maxFiles} pictures at a time.`);
      return next.slice(0, maxFiles);
    });
  }, [maxFiles]);

  // Paste a screenshot with Ctrl+V anywhere on the page.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const files = Array.from(e.clipboardData?.files ?? []);
      if (busy || files.length === 0) return;
      e.preventDefault();
      add(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [add, busy]);

  const reset = () => {
    setItems([]);
    setText(null);
    setError(null);
  };

  const run = async () => {
    setError(null);
    setText(null);
    setCopied(false);
    setProgress('Getting ready. The first time, your browser downloads the reader (a few MB)…');
    let worker: OcrWorker | null = null;
    let current = 0;
    const done: Item[] = [];
    try {
      worker = await createOcrWorker((f) => {
        if (!cancelled.current) setProgress(`Reading ${current} of ${items.length}… ${Math.round(f * 100)}%`);
      }, language);
      for (const { id, file } of items) {
        if (cancelled.current) return;
        current++;
        setProgress(`Reading ${current} of ${items.length}…`);
        try {
          const canvas = await prepare(file);
          const { data } = await worker.recognize(canvas);
          canvas.width = canvas.height = 0;
          done.push({ id, file, text: data.text.trim(), confidence: Math.round(data.confidence) });
        } catch (e) {
          done.push({ id, file, error: e instanceof Error ? e.message : 'This picture could not be read.' });
        }
        setItems((list) => list.map((i) => done.find((d) => d.id === i.id) ?? i));
      }
      const found = done.filter((d) => d.text);
      setText(done.length === 1 ? done[0].text ?? '' : found.map((d) => `--- ${d.file.name} ---\n${d.text}`).join('\n\n'));
      if (found.length === 0 && done.some((d) => !d.error)) setError('No text was found. Check the language, and use a sharp picture where the text is upright.');
    } catch {
      setError('The text reader could not start. Check your connection and try again.');
    } finally {
      await worker?.terminate().catch(() => undefined);
      setProgress(null);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setError('Your browser blocked copying. Select the text and copy it by hand.');
    }
  };

  const weak = items.some((i) => i.text && (i.confidence ?? 100) < 65);

  return (
    <div className={card}>
      {items.length === 0 ? (
        <FileDrop
          icon={ScanText}
          title="Choose photos or screenshots"
          hint={`JPG, PNG, WebP or iPhone HEIC, up to ${maxFiles}. You can also paste a screenshot with Ctrl+V.`}
          button="Select images"
          accept={IMAGE_ACCEPT}
          multiple
          onFiles={add}
        />
      ) : (
        <>
          <ul className="divide-y divide-slate-100 rounded-2xl border-[1.5px] border-[#ECEBF8]">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 p-3">
                <Thumb file={item.file} />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink">{item.file.name}</p>
                  <p className={`text-sm ${item.error ? 'font-semibold text-red-700' : 'text-ink-muted'}`}>
                    {item.error ?? (item.text === undefined ? 'Ready to read' : item.text ? `${item.text.split(/\s+/).length} words found` : 'No text found')}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  aria-label={`Remove ${item.file.name}`}
                  onClick={() => {
                    setItems(items.filter((i) => i.id !== item.id).map(({ id, file }) => ({ id, file })));
                    setText(null);
                    setError(null);
                  }}
                  className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-ink-muted transition hover:bg-slate-100 hover:text-red-600 disabled:opacity-40"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-5 max-w-xs">
            <label htmlFor="it-lang" className={label}>Language of the text</label>
            <select id="it-lang" className={field} disabled={busy} value={language} onChange={(e) => { setLanguage(e.target.value as OcrLanguage); setText(null); setError(null); }}>
              {OCR_LANGUAGES.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
          </div>
        </>
      )}

      {error && <Notice>{error}</Notice>}
      <ProLimitHint show={isFree && hitLimit}>Pro reads up to {getPlan('pro').limits.ocrImagesPerBatch} pictures at once.</ProLimitHint>

      {items.length > 0 && (
        <>
          <p className="mt-4 flex min-h-[24px] items-center gap-2 font-semibold text-ink-soft" role="status">
            {busy && <Loader2 className="h-5 w-5 animate-spin text-brand-600" aria-hidden="true" />} {progress}
          </p>
          <div className="mt-2 flex flex-wrap gap-3">
            {!text && (
              <button type="button" disabled={busy} onClick={() => void run()} className={primaryButton}>
                <ScanText className="h-5 w-5" aria-hidden="true" /> Read the text
              </button>
            )}
            <button type="button" disabled={busy} onClick={() => addRef.current?.click()} className={secondaryButton}>
              <Plus className="h-4 w-4" aria-hidden="true" /> Add more
            </button>
            <input
              ref={addRef}
              type="file"
              multiple
              accept={IMAGE_ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-label="Add more images"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                add(files);
              }}
            />
            <button type="button" disabled={busy} onClick={reset} className={secondaryButton}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
            </button>
          </div>
        </>
      )}

      {text && (
        <div className="mt-6">
          <label htmlFor="it-text" className={label}>Text found (you can correct it here)</label>
          <textarea id="it-text" dir={RTL_LANGUAGES.includes(language) ? 'rtl' : 'auto'} value={text} onChange={(e) => setText(e.target.value)} className={`${field} h-80 resize-y text-[15px] leading-relaxed`} />
          {weak && <p className="mt-2 text-sm font-semibold text-amber-800">Some of this was hard to read, so check it carefully.</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => void copy()} className={primaryButton}>
              {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
              {copied ? 'Copied' : 'Copy text'}
            </button>
        <span className="sr-only" role="status">{copied ? 'Copied' : ''}</span>
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([text], { type: 'text/plain;charset=utf-8' }), `${items.length === 1 ? baseName(items[0].file.name) : 'images'}-text.txt`)}
              className={secondaryButton}
            >
              <Download className="h-4 w-4" aria-hidden="true" /> Download .txt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Thumb({ file }: { file: File }) {
  const [url, setUrl] = useState<string | null>(null);
  const [broken, setBroken] = useState(false);
  useEffect(() => {
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return (
    <span className="flex h-14 w-14 flex-none items-center justify-center overflow-hidden rounded-xl bg-slate-50">
      {url && !broken ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" onError={() => setBroken(true)} className="h-full w-full object-cover" />
      ) : (
        <ScanText className="h-6 w-6 text-ink-muted" aria-hidden="true" />
      )}
    </span>
  );
}
