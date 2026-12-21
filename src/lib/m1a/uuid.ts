import { assertBatchLimit, M1A_LIMITS } from './limits';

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
