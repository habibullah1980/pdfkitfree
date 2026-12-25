'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, FileStack, Loader2, Plus, RotateCcw } from 'lucide-react';
import { formatBytes } from '@/lib/image-decode';
import { downloadBlob } from '@/lib/image-save';
import { countsToCsv, describePageSize, type CountRow } from '@/lib/page-count';
import { openPdfDocument } from '@/lib/pdfjs-client';
import { FileDrop, Notice, card, primaryButton, secondaryButton } from '@/components/tools/ToolUi';

const ACCEPT = '.pdf,application/pdf';

async function count(file: File): Promise<CountRow> {
  const base = { name: file.name, bytes: file.size };
  let doc: Awaited<ReturnType<typeof openPdfDocument>> | null = null;
  try {
    doc = await openPdfDocument(await file.arrayBuffer());
    const sizes = new Set<string>();
    // A sample is enough to name the size, and keeps very long documents fast.
    for (let i = 1; i <= Math.min(doc.numPages, 50); i++) {
      const { width, height } = (await doc.getPage(i)).getViewport({ scale: 1 });
      sizes.add(describePageSize(width, height));
      if (sizes.size > 1) break;
    }
    return { ...base, pages: doc.numPages, size: sizes.size > 1 ? 'Mixed sizes' : Array.from(sizes)[0] };
  } catch (e) {
    return { ...base, error: (e as Error)?.name === 'PasswordException' ? 'Needs a password' : 'Not a readable PDF' };
  } finally {
    await doc?.destroy().catch(() => undefined);
  }
}

/** Counts the pages of many PDFs at once. */
export function PageCounterTool() {
  const addRef = useRef<HTMLInputElement>(null);
  const run = useRef(0);
  const [rows, setRows] = useState<(CountRow & { id: number })[]>([]);
  const [progress, setProgress] = useState<string | null>(null);

  useEffect(() => () => void run.current++, []);

  const add = async (files: File[]) => {
    if (files.length === 0 || progress) return;
    const mine = ++run.current;
    for (let i = 0; i < files.length; i++) {
      setProgress(`Counting ${i + 1} of ${files.length}…`);
      const row = await count(files[i]);
      if (mine !== run.current) return;
      setRows((list) => [...list, { ...row, id: list.length }]);
    }
    setProgress(null);
  };

  const total = rows.reduce((sum, r) => sum + (r.pages ?? 0), 0);
  const failed = rows.filter((r) => r.error).length;

  return (
    <div className={card}>
      {rows.length === 0 && !progress ? (
        <FileDrop icon={FileStack} title="Choose PDFs to count" hint="One file or many at once. They stay on your device." button="Select PDF files" accept={ACCEPT} multiple onFiles={(f) => void add(f)} />
      ) : (
        <>
          <div className="rounded-2xl bg-brand-50 p-6 text-center" role="status">
            <p className="text-5xl font-extrabold text-ink">{total.toLocaleString('en-US')}</p>
            <p className="mt-1 font-bold text-ink-soft">
              {total === 1 ? 'page' : 'pages'} in {rows.length - failed} {rows.length - failed === 1 ? 'PDF' : 'PDFs'}
            </p>
            {progress && (
              <p className="mt-2 inline-flex items-center gap-2 text-sm text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> {progress}
              </p>
            )}
          </div>
          {failed > 0 && <Notice warning>{failed === 1 ? 'One file could not be counted and is not in the total.' : `${failed} files could not be counted and are not in the total.`}</Notice>}
          <div className="mt-5 overflow-x-auto rounded-2xl border-[1.5px] border-[#ECEBF8]">
            <table className="w-full min-w-[480px] text-left">
              <thead className="bg-slate-50 text-sm text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3">File</th>
                  <th scope="col" className="px-4 py-3 text-right">Pages</th>
                  <th scope="col" className="px-4 py-3">Page size</th>
                  <th scope="col" className="px-4 py-3 text-right">File size</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-ink">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="max-w-[260px] truncate px-4 py-3 font-semibold" title={r.name}>{r.name}</td>
                    {r.error ? (
                      <td colSpan={2} className="px-4 py-3 font-semibold text-red-700">{r.error}</td>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-right font-bold tabular-nums">{r.pages?.toLocaleString('en-US')}</td>
                        <td className="px-4 py-3 text-ink-soft">{r.size}</td>
                      </>
                    )}
                    <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{formatBytes(r.bytes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" disabled={Boolean(progress)} onClick={() => addRef.current?.click()} className={primaryButton}>
              <Plus className="h-5 w-5" aria-hidden="true" /> Add more PDFs
            </button>
            <input
              ref={addRef}
              type="file"
              multiple
              accept={ACCEPT}
              className="sr-only"
              tabIndex={-1}
              aria-label="Add more PDFs"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = '';
                void add(files);
              }}
            />
            <button type="button" disabled={Boolean(progress)} onClick={() => downloadBlob(new Blob(['\uFEFF', countsToCsv(rows)], { type: 'text/csv;charset=utf-8' }), 'pdf-page-count.csv')} className={secondaryButton}>
              <Download className="h-4 w-4" aria-hidden="true" /> Download list (CSV)
            </button>
            <button
              type="button"
              onClick={() => {
                run.current++;
                setRows([]);
                setProgress(null);
              }}
              className={secondaryButton}
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
            </button>
          </div>
        </>
      )}
    </div>
  );
}
