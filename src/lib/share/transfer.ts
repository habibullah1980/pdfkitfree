import { numberedName, parseOffer, totalSize, type FileInfo, type Message } from './protocol';
import type { Connection } from './connect';

/**
 * Sends and receives files over an open data channel. Either device can send,
 * one batch at a time in each direction. Progress counts bytes the receiving
 * device has confirmed, so both screens show what has really arrived.
 */

const READ_SIZE = 1024 * 1024;
const MAX_CHUNK = 64 * 1024;
const BUFFER_HIGH = 4 * 1024 * 1024;
const BUFFER_LOW = 1024 * 1024;
/** Bytes that may be on the way without confirmation, so a slow disk is not flooded. */
const WINDOW = 32 * 1024 * 1024;
const ACK_EVERY = 512 * 1024;
/** In-memory parts are folded into a Blob at this size; browsers can move Blobs out of memory. */
const FOLD_AT = 8 * 1024 * 1024;

export type BatchState = 'waiting' | 'active' | 'done' | 'declined';

export interface Batch {
  files: FileInfo[];
  total: number;
  bytes: number;
  state: BatchState;
  /** When the first byte could move. */
  startedAt?: number;
}

export interface ReceivedFile {
  name: string;
  size: number;
  /** Missing when the file was written straight to a folder. */
  blob?: Blob;
}

export interface LinkEvents {
  outgoing(batch: Batch): void;
  incoming(batch: Batch): void;
  received(file: ReceivedFile): void;
  /** The connection is over. `error` is empty when this device ended it. */
  closed(error: string | null): void;
}

interface Sink {
  write(chunk: ArrayBuffer): Promise<void> | void;
  finish(): Promise<ReceivedFile>;
  abort(): Promise<void>;
}

function memorySink(info: FileInfo): Sink {
  let folded: Blob[] = [];
  let parts: ArrayBuffer[] = [];
  let pending = 0;
  return {
    write(chunk) {
      parts.push(chunk);
      pending += chunk.byteLength;
      if (pending >= FOLD_AT) {
        folded.push(new Blob(parts));
        parts = [];
        pending = 0;
      }
    },
    async finish() {
      return { name: info.name, size: info.size, blob: new Blob([...folded, ...parts], { type: info.type }) };
    },
    async abort() {
      folded = [];
      parts = [];
    },
  };
}

async function exists(folder: FileSystemDirectoryHandle, name: string): Promise<boolean> {
  try {
    await folder.getFileHandle(name);
    return true;
  } catch (err) {
    if ((err as DOMException).name === 'NotFoundError') return false;
    if ((err as DOMException).name === 'TypeMismatchError') return true; // A folder has this name.
    throw err;
  }
}

/** Writes to a folder the user picked. Never replaces a file that is already there. */
async function folderSink(folder: FileSystemDirectoryHandle, info: FileInfo): Promise<Sink> {
  let name = info.name;
  for (let n = 2; await exists(folder, name); n++) name = numberedName(info.name, n);
  const handle = await folder.getFileHandle(name, { create: true });
  const out = await handle.createWritable();
  return {
    write: (chunk) => out.write(chunk),
    async finish() {
      await out.close();
      return { name, size: info.size };
    },
    async abort() {
      await out.abort().catch(() => undefined);
      await folder.removeEntry(name).catch(() => undefined);
    },
  };
}

const LOST = 'The connection to the other device was lost. Files that were not finished did not arrive. Connect again to send them.';
const BAD_DATA = 'The other device sent something unexpected, so the connection was closed.';
const BYE: Record<Extract<Message, { t: 'bye' }>['reason'], string> = {
  cancelled: 'The other device ended the connection.',
  'read-error': 'The other device could no longer read one of its files, so the transfer stopped.',
  'save-error': 'The other device could not save the files, so the transfer stopped. It may be out of space.',
};

export class FileLink {
  private out: (Batch & { sources: File[] }) | null = null;
  private in: Batch | null = null;
  private folder: FileSystemDirectoryHandle | null = null;
  private current: { sink: Sink; info: FileInfo; index: number; bytes: number } | null = null;
  private nextIndex = 0;
  private acked = 0;
  private over = false;
  private wake: (() => void) | null = null;
  /** Incoming messages are handled strictly one after another. */
  private queue: Promise<void> = Promise.resolve();
  private readonly pc: RTCPeerConnection;
  private readonly channel: RTCDataChannel;

  constructor(
    connection: Connection,
    private readonly on: LinkEvents
  ) {
    this.pc = connection.pc;
    this.channel = connection.channel;
    this.channel.bufferedAmountLowThreshold = BUFFER_LOW;
    this.channel.onbufferedamountlow = () => this.wake?.();
    this.channel.onmessage = (e) => {
      this.queue = this.queue.then(() => this.receive(e.data)).catch((err) => this.saveFailed(err));
    };
    // Queued, so a "bye" that arrived just before the close is read first.
    this.channel.onclose = () => void this.queue.then(() => this.end(LOST));
    this.pc.addEventListener('connectionstatechange', () => {
      if (this.pc.connectionState === 'failed') this.end(LOST);
    });
  }

  /** Offers files to the other device. They move once it accepts. */
  offer(sources: File[]) {
    if (this.over || !sources.length || this.out?.state === 'waiting' || this.out?.state === 'active') return;
    const files = sources.map((f) => ({ name: f.name, size: f.size, type: f.type }));
    this.out = { files, sources, total: totalSize(files), bytes: 0, state: 'waiting' };
    this.on.outgoing({ ...this.out });
    this.send({ t: 'offer', files });
  }

  /** Accepts the offered files, into memory or straight into a folder. */
  accept(folder: FileSystemDirectoryHandle | null = null) {
    if (this.over || this.in?.state !== 'waiting') return;
    this.folder = folder;
    this.nextIndex = 0;
    this.acked = 0;
    this.update('in', { state: 'active', startedAt: Date.now() });
    this.send({ t: 'accept' });
  }

  decline() {
    if (this.over || this.in?.state !== 'waiting') return;
    this.update('in', { state: 'declined' });
    this.send({ t: 'decline' });
  }

  /** Ends the connection from this side. */
  close() {
    this.leave('cancelled', null);
  }

  private send(message: Message) {
    if (this.channel.readyState === 'open') this.channel.send(JSON.stringify(message));
  }

  private update(side: 'in' | 'out', change: Partial<Batch>) {
    const batch = this[side];
    if (!batch) return;
    Object.assign(batch, change);
    if (side === 'in') this.on.incoming({ ...batch });
    else this.on.outgoing({ ...batch });
  }

  private async receive(data: string | ArrayBuffer) {
    if (this.over) return;
    if (typeof data !== 'string') return this.receiveChunk(data);
    let m: Message;
    try {
      m = JSON.parse(data);
    } catch {
      return this.leave('cancelled', BAD_DATA);
    }
    switch (m.t) {
      case 'offer': {
        const files = parseOffer(m.files);
        if (!files || this.in?.state === 'waiting' || this.in?.state === 'active') return this.leave('cancelled', BAD_DATA);
        this.in = { files, total: totalSize(files), bytes: 0, state: 'waiting' };
        this.on.incoming({ ...this.in });
        return;
      }
      case 'start': {
        const info = this.in?.files[m.index];
        if (this.in?.state !== 'active' || this.current || !info || m.index !== this.nextIndex) return this.leave('cancelled', BAD_DATA);
        this.current = { info, index: m.index, bytes: 0, sink: this.folder ? await folderSink(this.folder, info) : memorySink(info) };
        if (this.over) this.dropCurrent();
        return;
      }
      case 'end': {
        const cur = this.current;
        if (!this.in || !cur || cur.index !== m.index || cur.bytes !== cur.info.size) return this.leave('cancelled', BAD_DATA);
        const file = await cur.sink.finish();
        this.current = null;
        this.nextIndex++;
        this.on.received(file);
        this.send({ t: 'ack', bytes: this.in.bytes });
        if (this.nextIndex === this.in.files.length) {
          this.update('in', { state: 'done' });
          this.send({ t: 'done' });
        }
        return;
      }
      case 'accept':
        if (this.out?.state !== 'waiting') return;
        this.update('out', { state: 'active', startedAt: Date.now() });
        // Not awaited: confirmations have to be handled while the files are sent.
        void this.sendAll();
        return;
      case 'decline':
        if (this.out?.state === 'waiting') this.update('out', { state: 'declined' });
        return;
      case 'ack':
        if (this.out?.state === 'active' && Number.isSafeInteger(m.bytes)) {
          this.update('out', { bytes: Math.min(Math.max(m.bytes, this.out.bytes), this.out.total) });
          this.wake?.();
        }
        return;
      case 'done':
        if (this.out?.state === 'active') this.update('out', { state: 'done' });
        return;
      case 'bye':
        return this.end(BYE[m.reason] ?? BYE.cancelled);
    }
  }

  private async receiveChunk(chunk: ArrayBuffer) {
    const cur = this.current;
    if (!this.in || !cur || cur.bytes + chunk.byteLength > cur.info.size) return this.leave('cancelled', BAD_DATA);
    await cur.sink.write(chunk);
    cur.bytes += chunk.byteLength;
    this.update('in', { bytes: this.in.bytes + chunk.byteLength });
    if (this.in.bytes - this.acked >= ACK_EVERY) {
      this.acked = this.in.bytes;
      this.send({ t: 'ack', bytes: this.in.bytes });
    }
  }

  private async sendAll() {
    const batch = this.out!;
    const limit = this.pc.sctp?.maxMessageSize || MAX_CHUNK;
    const chunkSize = Math.min(limit, MAX_CHUNK);
    let sent = 0;
    try {
      for (let index = 0; index < batch.sources.length; index++) {
        const file = batch.sources[index];
        this.send({ t: 'start', index });
        for (let at = 0; at < file.size; at += READ_SIZE) {
          const block = await file.slice(at, at + READ_SIZE).arrayBuffer();
          for (let i = 0; i < block.byteLength; i += chunkSize) {
            while (!this.over && (this.channel.bufferedAmount > BUFFER_HIGH || sent - batch.bytes > WINDOW)) {
              await new Promise<void>((resolve) => (this.wake = resolve));
            }
            if (this.over) return;
            const chunk = block.slice(i, i + chunkSize);
            this.channel.send(chunk);
            sent += chunk.byteLength;
          }
        }
        if (this.over) return;
        this.send({ t: 'end', index });
      }
    } catch (err) {
      if (this.over) return;
      if (this.channel.readyState !== 'open') return this.end(LOST);
      console.error('[ShareFiles] sending failed:', err);
      this.leave('read-error', 'One of your files could no longer be read. It may have been moved, changed or deleted. Choose the files again.');
    }
  }

  private saveFailed(err: unknown) {
    if (this.over) return;
    console.error('[ShareFiles] saving failed:', err);
    this.leave('save-error', 'The files could not be saved on this device. Check that there is enough free space, then try again.');
  }

  /** Tells the other device why, then ends. */
  private leave(reason: Extract<Message, { t: 'bye' }>['reason'], error: string | null) {
    if (this.over) return;
    try {
      this.send({ t: 'bye', reason });
    } catch {
      // The channel closed in the meantime.
    }
    this.end(error);
  }

  private dropCurrent() {
    void this.current?.sink.abort();
    this.current = null;
  }

  private end(error: string | null) {
    if (this.over) return;
    this.over = true;
    this.wake?.();
    this.dropCurrent();
    // Closing the channel first lets a last "bye" get through.
    this.channel.close();
    setTimeout(() => this.pc.close(), 1000);
    this.on.closed(error);
  }
}
