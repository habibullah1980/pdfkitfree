'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, FileArchive, Loader2, Music, RefreshCw, Trash2 } from 'lucide-react';
import { convertAudio, outputName, type AudioFormat } from '@/lib/audio-convert';
import { formatBytes } from '@/lib/image-decode';
import { downloadBlob } from '@/lib/image-save';
import { ProLimitHint } from '@/components/ProLimitHint';
import { getPlan } from '@/lib/plans';
import { usePlanLimits } from '@/lib/use-plan-limits';
import { FileDrop, Notice, card, chip, label, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const MAX_BYTES = 300 * 1024 * 1024;
const FORMATS: { id: AudioFormat; name: string; hint: string }[] = [
  { id: 'mp3', name: 'MP3', hint: 'Small, and plays everywhere.' },
  { id: 'wav', name: 'WAV', hint: 'Not compressed, for editing. About 10 MB a minute in stereo.' },
  { id: 'ogg', name: 'OGG', hint: 'Opus sound in an OGG file. Very small, for games, apps and websites.' },
];
const RATES: Record<'mp3' | 'ogg', number[]> = { mp3: [64, 128, 192, 320], ogg: [48, 96, 128, 192] };
const BEST: Record<'mp3' | 'ogg', number> = { mp3: 192, ogg: 96 };

interface Row {
  id: number;
  file: File;
  state: 'ready' | 'working' | 'done' | 'failed';
  percent: number;
  error?: string;
  result?: { url: string; blob: Blob; name: string; seconds: number };
}

const fmtTime = (s: number) => {
  const all = Math.round(s);
  return `${Math.floor(all / 60)}:${String(all % 60).padStart(2, '0')}`;
};

let nextId = 1;

export function AudioConverterTool() {
  const { limits, isFree } = usePlanLimits();
  const maxFiles = limits.audioFilesPerBatch;
  const [rows, setRows] = useState<Row[]>([]);
  const [format, setFormat] = useState<AudioFormat>('mp3');
  const [kbps, setKbps] = useState(BEST.mp3);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [hitLimit, setHitLimit] = useState(false);
  const urls = useRef(new Set<string>());

  useEffect(() => {
    const open = urls.current;
    return () => open.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const drop = (row: Row) => {
    if (!row.result) return;
    URL.revokeObjectURL(row.result.url);
    urls.current.delete(row.result.url);
  };
  const patch = (id: number, change: Partial<Row>) => setRows((all) => all.map((r) => (r.id === id ? { ...r, ...change } : r)));

  /** New settings make the finished files out of date. */
  const resetResults = () => {
    rows.forEach(drop);
    setRows((all) => all.map((r) => ({ id: r.id, file: r.file, state: 'ready', percent: 0 })));
  };
  const choose = (f: AudioFormat) => {
    setFormat(f);
    if (f !== 'wav') setKbps(BEST[f]);
    resetResults();
  };

  const add = (files: File[]) => {
    const fits = files.filter((f) => f.size > 0 && f.size <= MAX_BYTES);
    const room = Math.max(0, maxFiles - rows.length);
    const problems: string[] = [];
    if (fits.length < files.length) problems.push(`Some files were left out because they are empty or over ${formatBytes(MAX_BYTES)}.`);
    if (fits.length > room) problems.push(`You can convert ${maxFiles} files at a time.`);
    setNotice(problems.join(' ') || null);
    setHitLimit(fits.length > room);
    setRows((all) => [...all, ...fits.slice(0, room).map((file) => ({ id: nextId++, file, state: 'ready' as const, percent: 0 }))]);
  };

  const convert = async () => {
    setBusy(true);
    setNotice(null);
    const taken = rows.flatMap((r) => (r.result ? [r.result.name] : []));
    for (const row of rows) {
      if (row.state === 'done') continue;
      patch(row.id, { state: 'working', percent: 0, error: undefined });
      try {
        const { blob, seconds } = await convertAudio(row.file, format, kbps, (percent) => patch(row.id, { percent }));
        const name = outputName(row.file.name, format, taken);
        taken.push(name);
        const url = URL.createObjectURL(blob);
        urls.current.add(url);
        patch(row.id, { state: 'done', percent: 100, result: { url, blob, name, seconds } });
      } catch (e) {
        patch(row.id, { state: 'failed', error: (e as Error).message || 'This file could not be converted.' });
      }
    }
    setBusy(false);
  };

  const saveAll = async () => {
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    rows.forEach((r) => r.result && zip.file(r.result.name, r.result.blob));
    downloadBlob(await zip.generateAsync({ type: 'blob' }), `converted-${format}.zip`);
  };

  const done = rows.filter((r) => r.state === 'done').length;
  const left = rows.length - done;

  return (
    <div className={card}>
      <fieldset disabled={busy}>
        <legend className={label}>Convert to</legend>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((f) => (
            <button key={f.id} type="button" aria-pressed={format === f.id} disabled={busy} onClick={() => choose(f.id)} className={chip(format === f.id)}>
              {f.name}
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">{FORMATS.find((f) => f.id === format)!.hint}</p>
      </fieldset>
      {format !== 'wav' && (
        <fieldset disabled={busy} className="mt-5">
          <legend className={label}>Quality</legend>
          <div className="flex flex-wrap gap-2">
            {RATES[format].map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={kbps === r}
                disabled={busy}
                onClick={() => {
                  setKbps(r);
                  resetResults();
                }}
                className={chip(kbps === r)}
              >
                {r} kbps
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-muted">
            A lower number makes a smaller file. {BEST[format]} kbps suits most music, {RATES[format][0]} kbps is fine for speech.
          </p>
        </fieldset>
      )}

      <div className="mt-6">
        {rows.length === 0 ? (
          <FileDrop
            icon={Music}
            title="Choose audio files"
            hint={`MP3, WAV, M4A, AAC, FLAC, OGG and more, up to ${maxFiles} at once. They stay on your device.`}
            button="Select audio"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.flac,.ogg,.oga,.opus,.weba,.webm,.mp4"
            multiple
            onFiles={add}
          />
        ) : (
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex items-center gap-3">
                  {r.state === 'working' ? (
                    <Loader2 className="h-5 w-5 flex-shrink-0 animate-spin text-brand-600" aria-hidden="true" />
                  ) : r.state === 'done' ? (
                    <CheckCircle2 className="h-5 w-5 flex-shrink-0 text-teal-700" aria-hidden="true" />
                  ) : (
                    <Music className="h-5 w-5 flex-shrink-0 text-brand-600" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-ink">{r.result?.name ?? r.file.name}</p>
                    <p className="text-sm text-ink-muted" role="status">
                      {r.result
                        ? `${fmtTime(r.result.seconds)}, ${formatBytes(r.file.size)} before, ${formatBytes(r.result.blob.size)} now`
                        : r.state === 'working'
                          ? `Converting, ${r.percent}%`
                          : formatBytes(r.file.size)}
                    </p>
                  </div>
                  {r.result && (
                    <a href={r.result.url} download={r.result.name} aria-label={`Download ${r.result.name}`} className={secondaryButton}>
                      <Download className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">Download</span>
                    </a>
                  )}
                  {!busy && (
                    <button
                      type="button"
                      aria-label={`Remove ${r.file.name}`}
                      onClick={() => {
                        drop(r);
                        setRows((all) => all.filter((x) => x.id !== r.id));
                      }}
                      className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full text-ink-muted transition hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {r.result && <audio controls preload="metadata" src={r.result.url} className="mt-3 w-full" aria-label={`Listen to ${r.result.name}`} />}
                {r.error && <Notice>{r.error}</Notice>}
              </li>
            ))}
          </ul>
        )}
      </div>
      {notice && <Notice warning>{notice}</Notice>}
      <ProLimitHint show={isFree && hitLimit}>Pro converts up to {getPlan('pro').limits.audioFilesPerBatch} files at once.</ProLimitHint>

      {rows.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-3">
          {left > 0 && (
            <button type="button" disabled={busy} onClick={() => void convert()} className={primaryButton}>
              {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <RefreshCw className="h-5 w-5" aria-hidden="true" />}
              {busy ? 'Converting…' : `Convert to ${format.toUpperCase()}`}
            </button>
          )}
          {done > 1 && !busy && (
            <button type="button" onClick={() => void saveAll()} className={left > 0 ? secondaryButton : primaryButton}>
              <FileArchive className="h-5 w-5" aria-hidden="true" /> Download all as ZIP
            </button>
          )}
          {!busy && (
            <button
              type="button"
              onClick={() => {
                rows.forEach(drop);
                setRows([]);
                setNotice(null);
              }}
              className={secondaryButton}
            >
              Start again
            </button>
          )}
        </div>
      )}
    </div>
  );
}
