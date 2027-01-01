'use client';

import React, { useRef, useState } from 'react';
import { Loader2, TriangleAlert, Upload, type LucideIcon } from 'lucide-react';

/** Parts shared by the newer tools. */

export const card = 'rounded-[28px] border-[1.5px] border-[#ECEBF8] bg-white p-5 shadow-sm sm:p-8';
export const field =
  'w-full rounded-xl border-[1.5px] border-[#D9D7F2] bg-white px-3.5 py-2.5 text-ink outline-none transition focus:border-brand-600';
export const label = 'mb-1.5 block text-sm font-bold text-ink';
export const primaryButton =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50';
export const secondaryButton =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-5 font-bold text-ink transition hover:border-brand-600 disabled:cursor-not-allowed disabled:opacity-50';
/** A choice in a row of choices. */
export const chip = (on: boolean) =>
  `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-4 text-sm font-bold transition disabled:opacity-50 ${on ? 'bg-brand-600 text-white' : 'border-[1.5px] border-[#D9D7F2] text-ink-soft hover:border-brand-600'}`;
/** Squares behind a transparent picture. */
export const checkerboard: React.CSSProperties = {
  backgroundImage: 'repeating-conic-gradient(#d9dbe4 0% 25%, #ffffff 0% 50%)',
  backgroundSize: '20px 20px',
};

interface FileDropProps {
  icon: LucideIcon;
  title: string;
  hint: string;
  button: string;
  accept: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}

export function FileDrop({ icon: Icon, title, hint, button, accept, multiple, onFiles }: FileDropProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (inputRef.current) inputRef.current.value = '';
    if (files.length > 0) onFiles(multiple ? files : files.slice(0, 1));
  };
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
        take(e.dataTransfer.files);
      }}
      className={`flex flex-col items-center rounded-3xl border-2 border-dashed px-6 py-14 text-center transition ${drag ? 'border-brand-600 bg-brand-50' : 'border-[#D9D7F2]'}`}
    >
      <input ref={inputRef} type="file" multiple={multiple} accept={accept} className="sr-only" tabIndex={-1} aria-label={button} onChange={(e) => take(e.target.files)} />
      <span className="flex h-16 w-16 items-center justify-center rounded-full border border-[#ECEBF8] bg-white shadow-sm">
        <Icon className="h-7 w-7 text-brand-600" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-xl font-bold text-ink">{title}</h2>
      <p className="mt-1 text-sm text-ink-muted">{hint}</p>
      <button type="button" onClick={() => inputRef.current?.click()} className={`${primaryButton} mt-6`}>
        <Upload className="h-5 w-5" aria-hidden="true" /> {button}
      </button>
    </div>
  );
}

/** Tells the person about a problem. `warning` is for a result that is usable but not complete. */
export function Notice({ children, warning = false }: { children: React.ReactNode; warning?: boolean }) {
  return (
    <div className={`mt-4 flex items-start gap-3 rounded-2xl p-4 ${warning ? 'bg-amber-50 text-amber-900' : 'bg-red-50 text-red-800'}`} role="alert">
      <TriangleAlert className="mt-0.5 h-5 w-5 flex-shrink-0" aria-hidden="true" />
      <p className="min-w-0 break-words font-bold">{children}</p>
    </div>
  );
}

/** How far a job is, with a button to stop it. */
export function Working({ text, percent, onStop }: { text: string; percent: number; onStop?: () => void }) {
  return (
    <div className="flex flex-col items-center py-10 text-center">
      <Loader2 className="h-9 w-9 animate-spin text-brand-600" aria-hidden="true" />
      <p className="mt-3 font-bold text-ink" role="status">{text}</p>
      <div className="mt-4 h-2 w-64 max-w-full overflow-hidden rounded-full bg-[#ECEBF8]" role="progressbar" aria-label={text} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className="h-full rounded-full bg-brand-600 transition-[width]" style={{ width: `${Math.max(4, percent)}%` }} />
      </div>
      {onStop && (
        <button type="button" onClick={onStop} className={`${secondaryButton} mt-5`}>
          Stop
        </button>
      )}
    </div>
  );
}
