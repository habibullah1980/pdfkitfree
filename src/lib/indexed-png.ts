import { crc32 } from '@/lib/image-bytes';

/** The picture's own colours when there are 256 or fewer, so it can be stored with no loss. */
export function exactPalette(rgba: Uint8ClampedArray | Uint8Array): { palette: number[][]; index: Uint8Array } | null {
  const seen = new Map<number, number>();
  const palette: number[][] = [];
  const index = new Uint8Array(rgba.length / 4);
  for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
    const key = ((rgba[i] << 24) | (rgba[i + 1] << 16) | (rgba[i + 2] << 8) | rgba[i + 3]) >>> 0;
    let at = seen.get(key);
    if (at === undefined) {
      if (palette.length === 256) return null;
      at = palette.length;
      seen.set(key, at);
      palette.push([rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3]]);
    }
    index[p] = at;
  }
  return { palette, index };
}

async function zlib(data: Uint8Array): Promise<Uint8Array> {
  if (typeof CompressionStream === 'undefined') {
    throw new Error('This browser is too old to compress PNG files. Save as JPG instead, or update the browser.');
  }
  const stream = new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(data.length + 12);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out, 4, 8 + data.length));
  return out;
}

/** Writes a PNG that stores one palette number per pixel. Palette entries are [r, g, b] or [r, g, b, a]. */
export async function encodeIndexedPng(index: Uint8Array, palette: number[][], width: number, height: number): Promise<Blob> {
  // Fewer colours fit in fewer bits per pixel.
  const depth = palette.length <= 2 ? 1 : palette.length <= 4 ? 2 : palette.length <= 16 ? 4 : 8;
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = depth;
  header[9] = 3; // palette colour type

  const colors = new Uint8Array(palette.length * 3);
  palette.forEach((c, i) => colors.set(c.slice(0, 3), i * 3));
  const alpha = Uint8Array.from(palette, (c) => c[3] ?? 255);

  // Each row starts with a filter byte; 0 (none) works best for palette pictures.
  const stride = Math.ceil((width * depth) / 8) + 1;
  const rows = new Uint8Array(stride * height);
  for (let y = 0; y < height; y++) {
    const start = y * stride + 1;
    for (let x = 0; x < width; x++) {
      const bit = x * depth;
      rows[start + (bit >> 3)] |= index[y * width + x] << (8 - depth - (bit & 7));
    }
  }

  const parts = [Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a), chunk('IHDR', header), chunk('PLTE', colors)];
  if (alpha.some((a) => a !== 255)) parts.push(chunk('tRNS', alpha));
  parts.push(chunk('IDAT', await zlib(rows)), chunk('IEND', new Uint8Array(0)));
  return new Blob(parts as BlobPart[], { type: 'image/png' });
}
