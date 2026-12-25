'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Check, CircleCheck, Copy, Download, FileIcon, FolderDown, Loader2, MonitorSmartphone, Plus, Send, TriangleAlert, Unplug, Upload, X } from 'lucide-react';
import { formatBytes } from '@/lib/image-decode';
import { hostConnection, joinConnection, ShareError, type Connection } from '@/lib/share/connect';
import { FileLink, type Batch, type ReceivedFile } from '@/lib/share/transfer';
import { displayCode, MAX_FILES, normaliseCode, totalSize } from '@/lib/share/protocol';

type Phase = 'start' | 'preparing' | 'code' | 'connecting' | 'connected' | 'ended';
type Received = ReceivedFile & { id: number; url?: string };
type FolderPicker = (options: { mode: 'readwrite' }) => Promise<FileSystemDirectoryHandle>;

/** Above this, keeping received files in browser memory gets risky, mostly on phones. */
const LARGE_BATCH = 1024 * 1024 * 1024;

const primary =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-brand-600 px-6 font-bold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50';
const secondary =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border-[1.5px] border-[#D9D7F2] px-5 font-bold text-ink transition hover:border-brand-600 disabled:cursor-not-allowed disabled:opacity-50';
const panel = 'rounded-2xl border-[1.5px] border-[#ECEBF8] p-5 sm:p-6';

const count = (n: number) => `${n} file${n === 1 ? '' : 's'}`;

function timeLeft(batch: Batch): string {
  const seconds = (Date.now() - (batch.startedAt ?? Date.now())) / 1000;
  if (seconds < 1.5 || batch.bytes === 0) return '';
  const speed = batch.bytes / seconds;
  const left = Math.ceil((batch.total - batch.bytes) / speed);
  const text = left < 60 ? `${left} s` : left < 3600 ? `${Math.ceil(left / 60)} min` : `${Math.floor(left / 3600)} h ${Math.ceil((left % 3600) / 60)} min`;
  return `${formatBytes(speed)}/s, about ${text} left`;
}

function Progress({ batch, label }: { batch: Batch; label: string }) {
  const pct = batch.state === 'done' ? 100 : batch.total ? Math.min(99, Math.floor((batch.bytes / batch.total) * 100)) : 0;
  return (
    <div className="mt-4">
      <div className="flex flex-wrap justify-between gap-x-4 text-sm font-bold text-ink">
        <span>
          {formatBytes(batch.bytes)} of {formatBytes(batch.total)}
        </span>
        <span>{pct}%</span>
      </div>
      <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-brand-600 transition-[width] duration-150" style={{ width: `${pct}%` }} />
      </div>
      {batch.state === 'active' && <p className="mt-2 min-h-[20px] text-sm text-ink-muted">{timeLeft(batch)}</p>}
    </div>
  );
}

function FileRows({ files, onRemove }: { files: { name: string; size: number }[]; onRemove?: (index: number) => void }) {
  return (
    <ul className="mt-4 max-h-64 divide-y divide-slate-100 overflow-y-auto">
      {files.map((f, i) => (
        <li key={`${i}-${f.name}`} className="flex items-center gap-3 py-2.5">
          <FileIcon className="h-5 w-5 flex-none text-brand-600" aria-hidden="true" />
          <span className="min-w-0 flex-1 truncate font-semibold text-ink" title={f.name}>
            {f.name}
          </span>
          <span className="flex-none text-sm text-ink-muted">{formatBytes(f.size)}</span>
          {onRemove && (
            <button type="button" onClick={() => onRemove(i)} aria-label={`Remove ${f.name}`} className="flex h-11 w-11 flex-none items-center justify-center rounded-full text-ink-muted hover:bg-slate-100 hover:text-ink">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Sends files straight between two browsers. The server only introduces them to each other. */
export function ShareFilesTool() {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const linkRef = useRef<FileLink | null>(null);
  const picksRef = useRef<File[]>([]);
  const urlsRef = useRef<string[]>([]);
  const nextId = useRef(1);
  /** Progress arrives many times a second; the screen updates about ten times. */
  const latest = useRef<{ in: Batch | null; out: Batch | null; timer: ReturnType<typeof setTimeout> | null }>({ in: null, out: null, timer: null });

  const [phase, setPhase] = useState<Phase>('start');
  const [picks, setPicks] = useState<File[]>([]);
  const [codeInput, setCodeInput] = useState('');
  const [code, setCode] = useState('');
  const [expiresAt, setExpiresAt] = useState(0);
  const [minutesLeft, setMinutesLeft] = useState(10);
  const [qr, setQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [incoming, setIncoming] = useState<Batch | null>(null);
  const [outgoing, setOutgoing] = useState<Batch | null>(null);
  const [received, setReceived] = useState<Received[]>([]);
  const [drag, setDrag] = useState(false);
  const [canPickFolder, setCanPickFolder] = useState(false);

  picksRef.current = picks;
  const link = code ? `${typeof window === 'undefined' ? '' : window.location.origin}/share-files#${code}` : '';
  const moving = incoming?.state === 'active' || outgoing?.state === 'active';
  const unsaved = received.some((f) => f.blob);

  const flush = useCallback(() => {
    if (latest.current.timer) clearTimeout(latest.current.timer);
    latest.current.timer = null;
    setIncoming(latest.current.in);
    setOutgoing(latest.current.out);
  }, []);

  const track = useCallback(
    (side: 'in' | 'out', batch: Batch) => {
      const changed = latest.current[side]?.state !== batch.state;
      latest.current[side] = batch;
      if (changed) flush();
      else latest.current.timer ??= setTimeout(flush, 100);
    },
    [flush]
  );

  const choose = (files: File[]) => {
    const room = MAX_FILES - picks.length;
    setNotice(files.length > room ? `You can send up to ${MAX_FILES} files at a time.` : null);
    setPicks([...picks, ...files.slice(0, room)]);
  };

  const sendPicks = useCallback(() => {
    if (!picksRef.current.length) return;
    linkRef.current?.offer(picksRef.current);
    setPicks([]);
  }, []);

  const start = useCallback(
    async (open: (signal: AbortSignal) => Promise<Connection>) => {
      abortRef.current?.abort();
      const abort = new AbortController();
      abortRef.current = abort;
      latest.current.in = null;
      latest.current.out = null;
      flush();
      setError(null);
      setNotice(null);
      try {
        const connection = await open(abort.signal);
        if (abort.signal.aborted) return connection.pc.close();
        linkRef.current = new FileLink(connection, {
          incoming: (b) => track('in', b),
          outgoing: (b) => track('out', b),
          received: ({ name, size, blob }) => {
            const url = blob && URL.createObjectURL(blob);
            if (url) urlsRef.current.push(url);
            setReceived((list) => [...list, { id: nextId.current++, name, size, blob, url }]);
          },
          closed: (message) => {
            linkRef.current = null;
            flush();
            setError(message);
            setPhase('ended');
          },
        });
        setPhase('connected');
        sendPicks();
      } catch (err) {
        if (abort.signal.aborted) return;
        if (!(err instanceof ShareError)) console.error('[ShareFiles] connecting failed:', err);
        setError(err instanceof ShareError ? err.message : 'The devices could not be connected. Please try again.');
        setPhase('start');
      }
    },
    [flush, sendPicks, track]
  );

  const host = () => {
    setPhase('preparing');
    void start((signal) =>
      hostConnection(
        {
          code: (c, until) => {
            setCode(c);
            setExpiresAt(until);
            setCopied(false);
            setPhase('code');
          },
          connecting: () => setPhase('connecting'),
        },
        signal
      )
    );
  };

  const join = useCallback(
    (value: string) => {
      if (!normaliseCode(value)) {
        setError('Enter the 6 letters and numbers shown on the other device.');
        return;
      }
      setPhase('connecting');
      void start((signal) => joinConnection(value, signal));
    },
    [start]
  );

  const cancel = () => {
    abortRef.current?.abort();
    setPhase('start');
  };

  const restart = () => {
    setError(null);
    setNotice(null);
    setCodeInput('');
    latest.current.in = null;
    latest.current.out = null;
    flush();
    setPhase('start');
  };

  // A scanned QR code or shared link carries the code after the #, which browsers do not send to servers.
  useEffect(() => {
    setCanPickFolder(typeof (window as unknown as { showDirectoryPicker?: FolderPicker }).showDirectoryPicker === 'function');
    const read = () => {
      const fromLink = normaliseCode(window.location.hash.slice(1));
      if (!fromLink || linkRef.current) return;
      window.history.replaceState(window.history.state, '', window.location.pathname);
      setCodeInput(displayCode(fromLink));
      rootRef.current?.scrollIntoView({ block: 'start' }); // On a phone the tool starts below the fold.
      join(fromLink);
    };
    // Deferred, so a mount that React undoes straight away (Strict Mode) does not use up the code.
    const timer = setTimeout(read);
    window.addEventListener('hashchange', read);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('hashchange', read);
    };
  }, [join]);

  useEffect(
    () => () => {
      abortRef.current?.abort();
      linkRef.current?.close();
      if (latest.current.timer) clearTimeout(latest.current.timer);
      urlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    },
    []
  );

  useEffect(() => {
    if (!link) return;
    let current = true;
    QRCode.toDataURL(link, { margin: 2, width: 480 })
      .then((url) => current && setQr(url))
      .catch(() => current && setQr(''));
    return () => {
      current = false;
    };
  }, [link]);

  useEffect(() => {
    if (phase !== 'code') return;
    const tick = () => setMinutesLeft(Math.max(1, Math.ceil((expiresAt - Date.now()) / 60_000)));
    tick();
    const timer = setInterval(tick, 5000);
    return () => clearInterval(timer);
  }, [phase, expiresAt]);

  // Phones cut the connection when the screen turns off, so keep it on while connected.
  useEffect(() => {
    if (phase !== 'code' && phase !== 'connecting' && phase !== 'connected') return;
    let lock: WakeLockSentinel | null = null;
    let active = true;
    const keepOn = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock?.request('screen');
        if (active) lock = next ?? null;
        else void next?.release();
      } catch {
        // Not allowed, for example in battery saver mode.
      }
    };
    void keepOn();
    document.addEventListener('visibilitychange', keepOn);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', keepOn);
      void lock?.release();
    };
  }, [phase]);

  useEffect(() => {
    if (!moving && !unsaved) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [moving, unsaved]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
    } catch {
      setNotice('The link could not be copied. Type the code on the other device instead.');
    }
  };

  const acceptToFolder = async () => {
    let folder: FileSystemDirectoryHandle;
    try {
      folder = await (window as unknown as { showDirectoryPicker: FolderPicker }).showDirectoryPicker({ mode: 'readwrite' });
    } catch (err) {
      if ((err as DOMException).name !== 'AbortError') setNotice('That folder cannot be used. Choose another one, or use Accept.');
      return;
    }
    setNotice(null);
    linkRef.current?.accept(folder);
  };

  const save = (file: Received) => {
    if (!file.url) return;
    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const saveAll = async () => {
    for (const file of received) {
      if (!file.url) continue;
      save(file);
      await new Promise((r) => setTimeout(r, 400)); // Browsers drop downloads that start at the same moment.
    }
  };

  const canChoose = phase === 'start' || (phase === 'connected' && outgoing?.state !== 'waiting' && outgoing?.state !== 'active');

  const picker = (
    <div className={`flex flex-col items-center rounded-2xl border-2 border-dashed px-5 py-8 text-center transition ${drag ? 'border-brand-600 bg-brand-50' : 'border-[#D9D7F2]'}`}>
      <Upload className="h-8 w-8 text-brand-600" aria-hidden="true" />
      <p className="mt-3 text-sm text-ink-muted">Any file type, up to {MAX_FILES} files at a time.</p>
      <button type="button" onClick={() => inputRef.current?.click()} className={`mt-4 ${primary}`}>
        <Plus className="h-5 w-5" aria-hidden="true" /> Choose files
      </button>
    </div>
  );

  const picked = (
    <>
      <FileRows files={picks} onRemove={(i) => setPicks(picks.filter((_, n) => n !== i))} />
      <p className="mt-3 text-sm font-semibold text-ink-soft">
        {count(picks.length)}, {formatBytes(totalSize(picks))}
      </p>
    </>
  );

  return (
    <div
      ref={rootRef}
      onDragOver={(e) => {
        e.preventDefault();
        if (canChoose) setDrag(true);
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrag(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        if (canChoose) choose(Array.from(e.dataTransfer.files));
      }}
      className="scroll-mt-24 rounded-[28px] border-[1.5px] border-[#ECEBF8] bg-white p-5 shadow-sm sm:p-8"
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label="Files to send"
        onChange={(e) => {
          choose(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />

      {error && (
        <p role="alert" className="mb-6 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 font-semibold text-amber-900">
          <TriangleAlert className="mt-0.5 h-5 w-5 flex-none" aria-hidden="true" /> {error}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-6 rounded-2xl bg-slate-50 p-4 text-sm font-semibold text-ink-soft">
          {notice}
        </p>
      )}

      {phase === 'start' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={panel} aria-labelledby="share-send">
            <h2 id="share-send" className="mb-4 text-xl font-bold text-ink">
              Send files
            </h2>
            {picks.length === 0 ? (
              picker
            ) : (
              <>
                {picked}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={host} className={primary}>
                    <Send className="h-5 w-5" aria-hidden="true" /> Get a code
                  </button>
                  <button type="button" onClick={() => inputRef.current?.click()} className={secondary}>
                    <Plus className="h-5 w-5" aria-hidden="true" /> Add more
                  </button>
                </div>
              </>
            )}
          </section>

          <section className={panel} aria-labelledby="share-receive">
            <h2 id="share-receive" className="text-xl font-bold text-ink">
              Receive files
            </h2>
            <p className="mt-2 text-ink-soft">Scan the QR code on the other device with your camera, or type its code here.</p>
            <form
              className="mt-5"
              onSubmit={(e) => {
                e.preventDefault();
                join(codeInput);
              }}
            >
              <label htmlFor="share-code" className="mb-1.5 block text-sm font-bold text-ink">
                Code from the other device
              </label>
              <input
                id="share-code"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="ABC 234"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={9}
                className="w-full rounded-xl border-[1.5px] border-[#D9D7F2] bg-white px-3.5 py-3 font-mono text-2xl font-bold tracking-[0.2em] text-ink outline-none transition placeholder:text-slate-300 focus:border-brand-600"
              />
              <button type="submit" disabled={!codeInput.trim()} className={`mt-4 ${primary}`}>
                Connect
              </button>
            </form>
          </section>
        </div>
      )}

      {(phase === 'preparing' || phase === 'connecting') && (
        <div className="flex flex-col items-center py-12 text-center" role="status">
          <Loader2 className="h-9 w-9 animate-spin text-brand-600 motion-reduce:animate-none" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-ink">{phase === 'preparing' ? 'Making your code' : 'Connecting the two devices'}</h2>
          {phase === 'connecting' && <p className="mt-1 text-ink-muted">This can take up to half a minute. Keep both pages open.</p>}
          <button type="button" onClick={cancel} className={`mt-6 ${secondary}`}>
            Cancel
          </button>
        </div>
      )}

      {phase === 'code' && (
        <div className="grid items-center gap-8 md:grid-cols-[minmax(0,1fr)_260px]">
          <div>
            <h2 className="text-xl font-bold text-ink">Connect the other device</h2>
            <p className="mt-2 text-ink-soft">
              Scan the QR code with its camera, or open <strong className="break-words">{window.location.host}/share-files</strong> there and type this code:
            </p>
            <p data-testid="share-code" className="mt-4 font-mono text-4xl font-extrabold tracking-[0.12em] text-ink sm:text-5xl">
              {displayCode(code)}
            </p>
            <p className="mt-3 text-sm text-ink-muted">
              Works once, for {minutesLeft} more minute{minutesLeft === 1 ? '' : 's'}. Only give it to the person who should get the files.
            </p>
            <p role="status" className="mt-5 flex items-center gap-2 font-semibold text-ink-soft">
              <Loader2 className="h-5 w-5 flex-none animate-spin text-brand-600 motion-reduce:animate-none" aria-hidden="true" /> Waiting for the other device. Keep this page open.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={() => void copyLink()} className={secondary}>
                {copied ? <Check className="h-5 w-5" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />} {copied ? 'Link copied' : 'Copy link'}
              </button>
              <button type="button" onClick={cancel} className={secondary}>
                Cancel
              </button>
            </div>
          </div>
          {qr && (
            // A data URL made on this page, so next/image has nothing to optimise.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qr} alt={`QR code that opens this page with code ${displayCode(code)}`} width={260} height={260} className="mx-auto w-full max-w-[260px] rounded-2xl border-[1.5px] border-[#ECEBF8]" />
          )}
        </div>
      )}

      {phase === 'connected' && (
        <>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <p role="status" className="flex items-center gap-2.5 font-bold text-teal-800">
              <MonitorSmartphone className="h-6 w-6" aria-hidden="true" /> Connected. Keep both pages open.
            </p>
            <button type="button" onClick={() => linkRef.current?.close()} className={secondary}>
              <Unplug className="h-5 w-5" aria-hidden="true" /> Disconnect
            </button>
          </div>

          <div className="space-y-5">
            {incoming && (incoming.state === 'waiting' || incoming.state === 'active') && (
              <section className={panel} aria-labelledby="share-in">
                <h2 id="share-in" className="text-xl font-bold text-ink">
                  {incoming.state === 'waiting' ? `The other device wants to send ${count(incoming.files.length)} (${formatBytes(incoming.total)})` : `Receiving ${count(incoming.files.length)}`}
                </h2>
                {incoming.state === 'waiting' ? (
                  <>
                    <FileRows files={incoming.files} />
                    <p className="mt-3 text-sm text-ink-muted">Only accept files from someone you know.</p>
                    {incoming.total > LARGE_BATCH && (
                      <p className="mt-2 text-sm font-semibold text-amber-900">
                        {canPickFolder
                          ? 'This is a lot of data. Choose "Accept into a folder" so it does not have to fit in the browser\'s memory.'
                          : 'This is a lot of data for this browser. If it stops, send fewer files at a time, or use Chrome or Edge on a computer.'}
                      </p>
                    )}
                    <div className="mt-5 flex flex-wrap gap-3">
                      <button type="button" onClick={() => linkRef.current?.accept()} className={primary}>
                        <Download className="h-5 w-5" aria-hidden="true" /> Accept
                      </button>
                      {canPickFolder && (
                        <button type="button" onClick={() => void acceptToFolder()} className={secondary}>
                          <FolderDown className="h-5 w-5" aria-hidden="true" /> Accept into a folder
                        </button>
                      )}
                      <button type="button" onClick={() => linkRef.current?.decline()} className={secondary}>
                        Decline
                      </button>
                    </div>
                  </>
                ) : (
                  <Progress batch={incoming} label="Receiving files" />
                )}
              </section>
            )}

            <section className={panel} aria-labelledby="share-out">
              {outgoing?.state === 'waiting' && (
                <>
                  <h2 id="share-out" className="text-xl font-bold text-ink">
                    Waiting for the other device to accept
                  </h2>
                  <FileRows files={outgoing.files} />
                </>
              )}
              {outgoing?.state === 'active' && (
                <>
                  <h2 id="share-out" className="text-xl font-bold text-ink">
                    Sending {count(outgoing.files.length)}
                  </h2>
                  <Progress batch={outgoing} label="Sending files" />
                </>
              )}
              {canChoose && (
                <>
                  {outgoing?.state === 'done' && (
                    <p role="status" className="mb-5 flex items-center gap-2 font-bold text-teal-800">
                      <CircleCheck className="h-6 w-6 flex-none" aria-hidden="true" /> {count(outgoing.files.length)} arrived on the other device ({formatBytes(outgoing.total)}).
                    </p>
                  )}
                  {outgoing?.state === 'declined' && (
                    <p role="status" className="mb-5 font-bold text-amber-900">
                      The other device declined the files.
                    </p>
                  )}
                  <h2 id="share-out" className="mb-4 text-xl font-bold text-ink">
                    {outgoing ? 'Send more files' : 'Send files to the other device'}
                  </h2>
                  {picks.length === 0 ? (
                    picker
                  ) : (
                    <>
                      {picked}
                      <div className="mt-5 flex flex-wrap gap-3">
                        <button type="button" onClick={sendPicks} className={primary}>
                          <Send className="h-5 w-5" aria-hidden="true" /> Send
                        </button>
                        <button type="button" onClick={() => inputRef.current?.click()} className={secondary}>
                          <Plus className="h-5 w-5" aria-hidden="true" /> Add more
                        </button>
                      </div>
                    </>
                  )}
                </>
              )}
            </section>
          </div>
        </>
      )}

      {phase === 'ended' && (
        <div className="flex flex-col items-center py-8 text-center">
          <Unplug className="h-9 w-9 text-brand-600" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-bold text-ink">Disconnected</h2>
          {outgoing?.state === 'done' && <p className="mt-1 text-ink-soft">{count(outgoing.files.length)} arrived on the other device.</p>}
          <button type="button" onClick={restart} className={`mt-6 ${primary}`}>
            Connect again
          </button>
        </div>
      )}

      {received.length > 0 && (
        <section className={`mt-5 ${panel}`} aria-labelledby="share-received">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="share-received" role="status" className="flex items-center gap-2 text-xl font-bold text-ink">
              <CircleCheck className="h-6 w-6 flex-none text-teal-700" aria-hidden="true" /> {count(received.length)} received
            </h2>
            {received.filter((f) => f.url).length > 1 && (
              <button type="button" onClick={() => void saveAll()} className={primary}>
                <Download className="h-5 w-5" aria-hidden="true" /> Save all
              </button>
            )}
          </div>
          <ul className="mt-3 divide-y divide-slate-100">
            {received.map((f) => (
              <li key={f.id} className="flex items-center gap-3 py-2.5">
                <FileIcon className="h-5 w-5 flex-none text-brand-600" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-semibold text-ink" title={f.name}>
                  {f.name}
                </span>
                <span className="flex-none text-sm text-ink-muted">{formatBytes(f.size)}</span>
                {f.url ? (
                  <button type="button" onClick={() => save(f)} aria-label={`Save ${f.name}`} className="inline-flex min-h-[44px] flex-none items-center gap-1.5 rounded-full px-3 font-bold text-brand-600 hover:bg-brand-50">
                    <Download className="h-4 w-4" aria-hidden="true" /> Save
                  </button>
                ) : (
                  <span className="flex-none text-sm font-bold text-teal-800">In your folder</span>
                )}
              </li>
            ))}
          </ul>
          {unsaved && <p className="mt-3 text-sm text-ink-muted">Save the files before you close this page. They are not kept anywhere else.</p>}
        </section>
      )}
    </div>
  );
}
