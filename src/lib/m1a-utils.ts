import yaml from 'js-yaml';
import { XMLBuilder, XMLParser } from 'fast-xml-parser';
import cronstrue from 'cronstrue';
import { CronExpressionParser } from 'cron-parser';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from 'docx';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';

export const M1A_LIMITS = {
  JSON_BYTES: 25 * 1024 * 1024,
  FORMAT_CONVERTER_BYTES: 10 * 1024 * 1024,
  CSV_BYTES: 250 * 1024 * 1024,
  CODE_FORMATTER_BYTES: 2 * 1024 * 1024,
  DIFF_PANE_BYTES: 5 * 1024 * 1024,
  JWT_BYTES: 1 * 1024 * 1024,
  UUID_BATCH_MAX: 10_000,
  CRON_BYTES: 1024,
  TEXT_BYTES: 20 * 1024 * 1024,
  MARKDOWN_BYTES: 5 * 1024 * 1024,
  HTML_TO_MD_BYTES: 5 * 1024 * 1024,
  MD_TO_DOCX_BYTES: 5 * 1024 * 1024,
  INVOICE_LOGO_BYTES: 5 * 1024 * 1024,
} as const;

export function getUtf8ByteLength(text: string): number {
  return new TextEncoder().encode(text).byteLength;
}

export function assertByteLimit(text: string, maxBytes: number, label: string): void {
  const bytes = getUtf8ByteLength(text);
  if (bytes > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(maxBytes >= 1024 * 1024 ? 0 : 3);
    throw new Error(`${label} exceeds the ${maxBytes >= 1024 ? `${mb} MB` : `${maxBytes} B`} browser limit.`);
  }
}

export function assertFileLimit(size: number, maxBytes: number, label: string): void {
  if (size > maxBytes) {
    const mb = Math.round(maxBytes / (1024 * 1024));
    throw new Error(`${label} exceeds the ${mb} MB browser limit.`);
  }
}

export function assertBatchLimit(count: number, maxCount: number, label: string): void {
  if (!Number.isInteger(count) || count < 1 || count > maxCount) {
    throw new Error(`${label} must be between 1 and ${maxCount.toLocaleString()}.`);
  }
}

/* 1. JSON Toolkit */
export function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortJsonKeys);
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortJsonKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

export function formatJsonText(
  input: string,
  opts: { indent?: number; minify?: boolean; sortKeys?: boolean } = {}
): string {
  assertByteLimit(input, M1A_LIMITS.JSON_BYTES, 'JSON input');
  const parsed = JSON.parse(input);
  const data = opts.sortKeys ? sortJsonKeys(parsed) : parsed;
  if (opts.minify) return JSON.stringify(data);
  return JSON.stringify(data, null, opts.indent ?? 2);
}

/* 2. Format Converter (JSON / YAML / XML) */
export type DataFormat = 'json' | 'yaml' | 'xml';

export function convertDataFormat(input: string, from: DataFormat, to: DataFormat): string {
  assertByteLimit(input, M1A_LIMITS.FORMAT_CONVERTER_BYTES, 'Input');
  let obj: unknown;
  if (from === 'json') {
    obj = JSON.parse(input);
  } else if (from === 'yaml') {
    obj = yaml.load(input);
  } else {
    const parser = new XMLParser({
      ignoreAttributes: false,
      processEntities: false, // XXE / entity-expansion protection
    });
    obj = parser.parse(input);
  }

  if (to === 'json') return JSON.stringify(obj, null, 2);
  if (to === 'yaml') return yaml.dump(obj, { noRefs: true, lineWidth: 100 });
  const builder = new XMLBuilder({ ignoreAttributes: false, format: true });
  return builder.build(typeof obj === 'object' && obj !== null ? obj : { root: obj });
}

/* 3. CSV Formula Neutralization */
export function neutralizeCsvCell(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

/* 4. Unit & Arbitrary-Precision Number Base Converter */
export function convertNumberBase(raw: string, fromBase: 2 | 8 | 10 | 16, toBase: 2 | 8 | 10 | 16): string {
  const clean = raw.trim().replace(/^0[bxo]/i, '');
  if (!clean) return '';
  const neg = clean.startsWith('-');
  const digits = neg ? clean.slice(1) : clean;
  const validators: Record<number, RegExp> = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9a-fA-F]+$/,
  };
  if (!validators[fromBase].test(digits)) {
    throw new Error(`Invalid base-${fromBase} integer.`);
  }
  let val = BigInt(0);
  const b = BigInt(fromBase);
  for (const ch of digits) {
    val = val * b + BigInt(parseInt(ch, fromBase));
  }
  const out = val.toString(toBase).toUpperCase();
  return neg && val !== BigInt(0) ? `-${out}` : out;
}

/* 7. JWT Decoder & Local WebCrypto HMAC Verifier */
function base64UrlToUint8Array(b64u: string): Uint8Array {
  const pad = '='.repeat((4 - (b64u.length % 4)) % 4);
  const b64 = (b64u + pad).replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

export function decodeJwtParts(token: string): {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signatureB64Url: string;
} {
  assertByteLimit(token, M1A_LIMITS.JWT_BYTES, 'JWT');
  const parts = token.trim().split('.');
  if (parts.length !== 3) throw new Error('JWT must have 3 dot-separated segments.');
  const dec = new TextDecoder();
  const header = JSON.parse(dec.decode(base64UrlToUint8Array(parts[0]))) as Record<string, unknown>;
  const payload = JSON.parse(dec.decode(base64UrlToUint8Array(parts[1]))) as Record<string, unknown>;
  return { header, payload, signatureB64Url: parts[2] };
}

export async function verifyJwtHmac(token: string, secret: string): Promise<{ valid: boolean; alg: string }> {
  assertByteLimit(token, M1A_LIMITS.JWT_BYTES, 'JWT');
  const parts = token.trim().split('.');
  if (parts.length !== 3) throw new Error('JWT must have 3 segments.');
  const { header } = decodeJwtParts(token);
  const alg = String(header.alg || '');
  const hashMap: Record<string, string> = {
    HS256: 'SHA-256',
    HS384: 'SHA-384',
    HS512: 'SHA-512',
  };
  const hashName = hashMap[alg];
  if (!hashName) throw new Error(`Unsupported HMAC algorithm "${alg}" (supports HS256, HS384, HS512).`);

  const enc = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: hashName },
    false,
    ['verify']
  );
  const sig = base64UrlToUint8Array(parts[2]);
  const data = enc.encode(`${parts[0]}.${parts[1]}`);
  const valid = await globalThis.crypto.subtle.verify(
    'HMAC',
    key,
    sig.buffer.slice(sig.byteOffset, sig.byteOffset + sig.byteLength) as ArrayBuffer,
    data
  );
  return { valid, alg };
}

/* 8. UUID & Crypto Token Generator */
export type TokenKind = 'uuid-v4' | 'uuid-v7' | 'nanoid' | 'hex-32';

export function generateCryptoTokens(kind: TokenKind, count: number): string[] {
  assertBatchLimit(count, M1A_LIMITS.UUID_BATCH_MAX, 'Batch count');
  const out: string[] = [];
  const nanoAlphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz-';
  for (let i = 0; i < count; i++) {
    if (kind === 'uuid-v4') {
      out.push(globalThis.crypto.randomUUID());
    } else if (kind === 'uuid-v7') {
      const bytes = new Uint8Array(16);
      globalThis.crypto.getRandomValues(bytes);
      const ms = BigInt(Date.now());
      bytes[0] = Number((ms >> BigInt(40)) & BigInt(0xff));
      bytes[1] = Number((ms >> BigInt(32)) & BigInt(0xff));
      bytes[2] = Number((ms >> BigInt(24)) & BigInt(0xff));
      bytes[3] = Number((ms >> BigInt(16)) & BigInt(0xff));
      bytes[4] = Number((ms >> BigInt(8)) & BigInt(0xff));
      bytes[5] = Number(ms & BigInt(0xff));
      bytes[6] = (bytes[6] & 0x0f) | 0x70;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
      out.push(`${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`);
    } else if (kind === 'nanoid') {
      const bytes = new Uint8Array(21);
      globalThis.crypto.getRandomValues(bytes);
      out.push(Array.from(bytes).map((b) => nanoAlphabet[b & 63]).join(''));
    } else {
      const bytes = new Uint8Array(32);
      globalThis.crypto.getRandomValues(bytes);
      out.push(Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join(''));
    }
  }
  return out;
}

/* 10. Cron Explainer */
export function explainCronExpression(expr: string, nextCount = 5): { description: string; nextRuns: string[] } {
  assertByteLimit(expr, M1A_LIMITS.CRON_BYTES, 'Cron expression');
  const trimmed = expr.trim();
  const description = cronstrue.toString(trimmed);
  const interval = CronExpressionParser.parse(trimmed);
  const nextRuns: string[] = [];
  for (let i = 0; i < nextCount; i++) {
    nextRuns.push(interval.next().toISOString() ?? '');
  }
  return { description, nextRuns };
}

/* 11. Text Toolkit */
export function analyzeTextStats(text: string): {
  characters: number;
  charactersNoSpaces: number;
  words: number;
  lines: number;
} {
  assertByteLimit(text, M1A_LIMITS.TEXT_BYTES, 'Text input');
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;
  return {
    characters: text.length,
    charactersNoSpaces: text.replace(/\s/g, '').length,
    words,
    lines,
  };
}

/* 12. Markdown Toolkit (Sanitized HTML only) */
export function renderSanitizedMarkdownHtml(md: string): string {
  assertByteLimit(md, M1A_LIMITS.MARKDOWN_BYTES, 'Markdown input');
  const rawHtml = marked.parse(md, { async: false }) as string;
  if (typeof window !== 'undefined' && typeof DOMPurify.sanitize === 'function') {
    return DOMPurify.sanitize(rawHtml);
  }
  // Fallback for Node test environments without a global window: strip <script> / event handlers
  return rawHtml
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');
}

/* 13. HTML to Markdown */
export function convertHtmlToMarkdown(html: string): string {
  assertByteLimit(html, M1A_LIMITS.HTML_TO_MD_BYTES, 'HTML input');
  const td = new TurndownService({ headingStyle: 'atx', codeBlockStyle: 'fenced' });
  td.use(gfm);
  return td.turndown(html);
}

/* 14. Markdown to Word (.docx) — Standard Markdown only (no LaTeX/OMML) */
export async function markdownToDocxBytes(md: string): Promise<Uint8Array> {
  assertByteLimit(md, M1A_LIMITS.MD_TO_DOCX_BYTES, 'Markdown input');
  const tokens = marked.lexer(md);
  const children: Paragraph[] = [];

  for (const tok of tokens) {
    if (tok.type === 'heading') {
      const levels = [
        HeadingLevel.HEADING_1,
        HeadingLevel.HEADING_2,
        HeadingLevel.HEADING_3,
        HeadingLevel.HEADING_4,
        HeadingLevel.HEADING_5,
        HeadingLevel.HEADING_6,
      ];
      children.push(
        new Paragraph({
          text: tok.text,
          heading: levels[Math.min(5, Math.max(0, tok.depth - 1))],
        })
      );
    } else if (tok.type === 'paragraph') {
      children.push(new Paragraph({ children: [new TextRun(tok.text)] }));
    } else if (tok.type === 'code') {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: tok.text, font: 'Courier New', size: 20 })],
        })
      );
    } else if (tok.type === 'list') {
      for (const item of tok.items) {
        children.push(new Paragraph({ text: item.text, bullet: { level: 0 } }));
      }
    } else if (tok.type === 'blockquote') {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: tok.text, italics: true })],
          indent: { left: 720 },
        })
      );
    }
  }

  if (children.length === 0) {
    children.push(new Paragraph({ text: '' }));
  }

  const doc = new Document({ sections: [{ children }] });
  const buf = await Packer.toBuffer(doc);
  return new Uint8Array(buf);
}

/* 15. Invoice Generator (with WinAnsi non-Latin safety) */
export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoicePayload {
  invoiceNumber: string;
  issueDate: string;
  fromName: string;
  toName: string;
  currency: string;
  taxPercent: number;
  notes?: string;
  items: InvoiceLineItem[];
}

export function sanitizeWinAnsi(text: string): { safe: string; hadUnsupported: boolean } {
  // WinAnsi (ISO-8859-1 / Windows-1252 printable range)
  let hadUnsupported = false;
  const safe = Array.from(text)
    .map((ch) => {
      const code = ch.charCodeAt(0);
      if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff)) {
        return ch;
      }
      hadUnsupported = true;
      return '?';
    })
    .join('');
  return { safe, hadUnsupported };
}

export async function generateInvoicePdfBytes(
  payload: InvoicePayload
): Promise<{ bytes: Uint8Array; hadUnsupportedChars: boolean }> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let hadUnsupportedChars = false;

  const clean = (s: string) => {
    const res = sanitizeWinAnsi(s);
    if (res.hadUnsupported) hadUnsupportedChars = true;
    return res.safe;
  };

  let y = 780;
  page.drawText('INVOICE', { x: 50, y, size: 22, font: bold, color: rgb(0.29, 0.25, 0.89) });
  page.drawText(clean(`#${payload.invoiceNumber}`), { x: 420, y, size: 12, font: bold });
  y -= 20;
  page.drawText(clean(`Date: ${payload.issueDate}`), { x: 420, y, size: 10, font });

  y -= 30;
  page.drawText(clean(`From: ${payload.fromName}`), { x: 50, y, size: 11, font: bold });
  y -= 18;
  page.drawText(clean(`Bill To: ${payload.toName}`), { x: 50, y, size: 11, font });

  y -= 34;
  page.drawText('Description', { x: 50, y, size: 10, font: bold });
  page.drawText('Qty', { x: 340, y, size: 10, font: bold });
  page.drawText('Unit Price', { x: 400, y, size: 10, font: bold });
  page.drawText('Total', { x: 490, y, size: 10, font: bold });
  y -= 14;

  let subtotal = 0;
  for (const item of payload.items) {
    const lineTotal = item.quantity * item.unitPrice;
    subtotal += lineTotal;
    page.drawText(clean(item.description).slice(0, 48), { x: 50, y, size: 10, font });
    page.drawText(String(item.quantity), { x: 340, y, size: 10, font });
    page.drawText(clean(`${payload.currency} ${item.unitPrice.toFixed(2)}`), { x: 400, y, size: 10, font });
    page.drawText(clean(`${payload.currency} ${lineTotal.toFixed(2)}`), { x: 490, y, size: 10, font });
    y -= 18;
    if (y < 100) break;
  }

  const tax = subtotal * (payload.taxPercent / 100);
  const total = subtotal + tax;
  y -= 16;
  page.drawText(clean(`Subtotal: ${payload.currency} ${subtotal.toFixed(2)}`), { x: 390, y, size: 10, font });
  y -= 16;
  page.drawText(clean(`Tax (${payload.taxPercent}%): ${payload.currency} ${tax.toFixed(2)}`), { x: 390, y, size: 10, font });
  y -= 18;
  page.drawText(clean(`Total: ${payload.currency} ${total.toFixed(2)}`), { x: 390, y, size: 12, font: bold });

  if (payload.notes) {
    y -= 36;
    page.drawText(clean(`Notes: ${payload.notes}`).slice(0, 90), { x: 50, y, size: 9, font });
  }

  const bytes = await doc.save();
  return { bytes: new Uint8Array(bytes), hadUnsupportedChars };
}
