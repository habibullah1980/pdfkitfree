/**
 * Shared rules for device-to-device file sharing: the pairing code, the
 * messages the two browsers exchange, and checks on what the other side sends.
 * No browser or server APIs here, so both sides and the tests can use it.
 */

/** No 0/O, 1/I/L: they are easy to mix up when a code is read aloud. */
export const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const CODE_LENGTH = 6;
/** How long an unused code works. */
export const CODE_TTL_MS = 10 * 60 * 1000;
/** Connection details (SDP) are a few KB. Anything bigger is not ours. */
export const MAX_SDP_LENGTH = 20_000;
export const MAX_FILES = 100;

/** Turns "abc-234" or "ABC 234" into "ABC234". Returns null when it cannot be a code. */
export function normaliseCode(input: string): string | null {
  const code = input.toUpperCase().replace(/[\s-]+/g, '');
  if (code.length !== CODE_LENGTH) return null;
  return Array.from(code).every((c) => CODE_ALPHABET.includes(c)) ? code : null;
}

/** "ABC234" -> "ABC 234" */
export const displayCode = (code: string) => `${code.slice(0, 3)} ${code.slice(3)}`;

export interface FileInfo {
  name: string;
  size: number;
  type: string;
}

/** Control messages. File bytes travel as binary messages between `start` and `end`. */
export type Message =
  | { t: 'offer'; files: FileInfo[] }
  | { t: 'accept' }
  | { t: 'decline' }
  | { t: 'start'; index: number }
  | { t: 'end'; index: number }
  /** Bytes of the current batch that the receiver has stored. */
  | { t: 'ack'; bytes: number }
  | { t: 'done' }
  | { t: 'bye'; reason: 'cancelled' | 'read-error' | 'save-error' };

/** A name that is safe to save: no folders, control characters or text-direction tricks. */
export function safeFileName(name: string): string {
  const clean = name
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, '')
    .replace(/[\\/:*?"<>|]/g, '_')
    .replace(/^[.\s]+|[.\s]+$/g, '');
  if (!clean) return 'file';
  if (clean.length <= 200) return clean;
  const ext = /\.[^.]{1,12}$/.exec(clean)?.[0] ?? '';
  return clean.slice(0, 200 - ext.length) + ext;
}

/** "a.pdf" with n = 2 -> "a (2).pdf" */
export function numberedName(name: string, n: number): string {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? `${name.slice(0, dot)} (${n})${name.slice(dot)}` : `${name} (${n})`;
}

/**
 * Only picture, sound, video and PDF types are kept. Other types (HTML, SVG)
 * could run scripts on this site if the received file were opened in a tab.
 */
export function safeMimeType(type: string): string {
  return /^(image\/(jpeg|png|gif|webp|heic|heif|avif)|(video|audio)\/[a-z0-9.+-]+|application\/pdf)$/.test(type)
    ? type
    : 'application/octet-stream';
}

/** Checks a file list from the other device. Returns null when it is not valid. */
export function parseOffer(files: unknown): FileInfo[] | null {
  if (!Array.isArray(files) || files.length === 0 || files.length > MAX_FILES) return null;
  const used = new Set<string>();
  const list: FileInfo[] = [];
  for (const f of files) {
    if (!f || typeof f.name !== 'string' || !Number.isSafeInteger(f.size) || f.size < 0) return null;
    const base = safeFileName(f.name);
    let name = base;
    for (let n = 2; used.has(name.toLowerCase()); n++) name = numberedName(base, n);
    used.add(name.toLowerCase());
    list.push({ name, size: f.size, type: safeMimeType(String(f.type ?? '')) });
  }
  return list;
}

export const totalSize = (files: { size: number }[]) => files.reduce((sum, f) => sum + f.size, 0);
