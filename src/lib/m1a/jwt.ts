import { assertByteLimit, M1A_LIMITS } from './limits';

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
