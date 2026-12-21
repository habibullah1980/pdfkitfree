'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { HashWorkerResponse } from '@/workers/file-hash.worker';

export function FileHashClient() {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [busy, setBusy] = useState(false);
  const [mobileWarning, setMobileWarning] = useState(false);
  const [hashes, setHashes] = useState<{ md5: string; sha256: string; sha512: string; crc32: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const startHash = (selected: File | null) => {
    if (!selected) return;
    workerRef.current?.terminate();
    setFile(selected);
    setHashes(null);
    setError(null);
    setProgress(0);
    setBusy(true);

    const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    setMobileWarning(isMobile && selected.size > 500 * 1024 * 1024);

    const worker = new Worker(new URL('../../../workers/file-hash.worker.ts', import.meta.url));
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<HashWorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'progress') {
        setProgress(msg.percent);
      } else if (msg.type === 'result') {
        setHashes({ md5: msg.md5, sha256: msg.sha256, sha512: msg.sha512, crc32: msg.crc32 });
        setBusy(false);
        worker.terminate();
      } else if (msg.type === 'cancelled') {
        setBusy(false);
        setError('Hashing cancelled.');
        worker.terminate();
      } else if (msg.type === 'error') {
        setBusy(false);
        setError(msg.message);
        worker.terminate();
      }
    };

    worker.onerror = (err) => {
      setBusy(false);
      setError(err.message || 'Web Worker error');
      worker.terminate();
    };

    worker.postMessage({ type: 'hash', file: selected });
  };

  const cancelHash = () => {
    workerRef.current?.postMessage({ type: 'cancel' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input type="file" aria-label="Select file to hash" onChange={(e) => startHash(e.target.files?.[0] ?? null)} className="text-xs" />
        {busy && (
          <button type="button" onClick={cancelHash} className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700">
            Cancel
          </button>
        )}
        <span className="ml-auto text-xs text-ink-muted">4 MB chunked Web Worker &bull; Zero uploads</span>
      </div>

      {mobileWarning && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          Large file (&gt; 500 MB) detected on a mobile browser; iOS/WebKit tabs may suspend under memory pressure.
        </p>
      )}

      {file && busy && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-ink">
            <span>Hashing {file.name}...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full bg-brand-600 transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

      {hashes && (
        <div aria-live="polite" className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs">
          <div><strong className="text-ink">MD5:</strong> <span className="break-all">{hashes.md5}</span></div>
          <div><strong className="text-ink">SHA-256:</strong> <span className="break-all">{hashes.sha256}</span></div>
          <div><strong className="text-ink">SHA-512:</strong> <span className="break-all">{hashes.sha512}</span></div>
          <div><strong className="text-ink">CRC32:</strong> <span className="break-all">{hashes.crc32}</span></div>
        </div>
      )}
    </div>
  );
}
