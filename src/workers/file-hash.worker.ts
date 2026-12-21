import { createCRC32, createMD5, createSHA256, createSHA512 } from 'hash-wasm';

const CHUNK_SIZE = 4 * 1024 * 1024; // 4 MB
let cancelled = false;

export type HashWorkerRequest =
  | { type: 'hash'; file: File }
  | { type: 'cancel' };

export type HashWorkerResponse =
  | { type: 'progress'; percent: number; processedBytes: number; totalBytes: number }
  | { type: 'result'; md5: string; sha256: string; sha512: string; crc32: string }
  | { type: 'cancelled' }
  | { type: 'error'; message: string };

self.onmessage = async (event: MessageEvent<HashWorkerRequest>) => {
  const msg = event.data;
  if (msg.type === 'cancel') {
    cancelled = true;
    return;
  }

  if (msg.type === 'hash') {
    cancelled = false;
    try {
      const { file } = msg;
      const [md5, sha256, sha512, crc32] = await Promise.all([
        createMD5(),
        createSHA256(),
        createSHA512(),
        createCRC32(),
      ]);
      md5.init();
      sha256.init();
      sha512.init();
      crc32.init();

      const totalBytes = file.size;
      let offset = 0;
      while (offset < totalBytes) {
        if (cancelled) {
          self.postMessage({ type: 'cancelled' } satisfies HashWorkerResponse);
          return;
        }
        const slice = file.slice(offset, Math.min(offset + CHUNK_SIZE, totalBytes));
        const chunk = new Uint8Array(await slice.arrayBuffer());
        md5.update(chunk);
        sha256.update(chunk);
        sha512.update(chunk);
        crc32.update(chunk);
        offset += chunk.byteLength;
        self.postMessage({
          type: 'progress',
          percent: totalBytes > 0 ? Math.round((offset / totalBytes) * 100) : 100,
          processedBytes: offset,
          totalBytes,
        } satisfies HashWorkerResponse);
      }

      if (cancelled) {
        self.postMessage({ type: 'cancelled' } satisfies HashWorkerResponse);
        return;
      }

      self.postMessage({
        type: 'result',
        md5: md5.digest('hex'),
        sha256: sha256.digest('hex'),
        sha512: sha512.digest('hex'),
        crc32: crc32.digest('hex'),
      } satisfies HashWorkerResponse);
    } catch (err) {
      self.postMessage({
        type: 'error',
        message: err instanceof Error ? err.message : String(err),
      } satisfies HashWorkerResponse);
    }
  }
};
