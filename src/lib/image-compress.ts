import { applyPalette, quantize } from 'gifenc';
import { baseName, canvasToBlob, decodeImage, drawToCanvas, isHeicFile } from '@/lib/image-decode';
import { encodeIndexedPng, exactPalette } from '@/lib/indexed-png';

export type CompressLevel = 'small' | 'balanced' | 'best';
export type CompressFormat = 'same' | 'jpg' | 'png' | 'webp';

/** JPG/WebP quality and PNG colour count for each level. */
export const LEVELS: Record<CompressLevel, { label: string; hint: string; quality: number; colors: number }> = {
  small: { label: 'Smallest', hint: 'For forms and slow connections', quality: 0.5, colors: 64 },
  balanced: { label: 'Balanced', hint: 'Good for most photos', quality: 0.72, colors: 128 },
  best: { label: 'Best quality', hint: 'Hardest to tell apart', quality: 0.86, colors: 256 },
};

export interface CompressOptions {
  level: CompressLevel;
  format: CompressFormat;
  /** Longest side in pixels; larger pictures are scaled down. Null keeps the size. */
  maxSide: number | null;
}

export interface CompressedImage {
  blob: Blob;
  name: string;
  width: number;
  height: number;
  /** True when compressing would have made the file bigger, so the original was kept unchanged. */
  keptOriginal: boolean;
}

type OutType = 'image/jpeg' | 'image/png' | 'image/webp';
const EXT: Record<OutType, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

export function isSupportedImage(file: File): boolean {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || isHeicFile(file);
}

export function outputType(file: File, format: CompressFormat): OutType {
  if (format === 'jpg') return 'image/jpeg';
  if (format === 'png') return 'image/png';
  if (format === 'webp') return 'image/webp';
  // HEIC cannot be written by browsers, so it becomes a JPG.
  return file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg';
}

/** PNG has no quality setting, so the file shrinks by storing fewer colours. */
async function toSmallPng(canvas: HTMLCanvasElement, colors: number): Promise<Blob> {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Your browser blocked image editing.');
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  // Few colours already (logos, screenshots): nothing is lost at all.
  const exact = exactPalette(data);
  if (exact) return encodeIndexedPng(exact.index, exact.palette, width, height);

  let hasAlpha = false;
  for (let i = 3; i < data.length && !hasAlpha; i += 4) hasAlpha = data[i] !== 255;
  const format = hasAlpha ? 'rgba4444' : 'rgb565';
  const palette = quantize(data, colors, { format });
  return encodeIndexedPng(applyPalette(data, palette, format), palette, width, height);
}

export async function compressImage(file: File, opts: CompressOptions): Promise<CompressedImage> {
  const type = outputType(file, opts.format);
  const { quality, colors } = LEVELS[opts.level];
  const img = await decodeImage(file);
  try {
    const scale = opts.maxSide ? Math.min(1, opts.maxSide / Math.max(img.width, img.height)) : 1;
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = drawToCanvas(img, width, height, type === 'image/jpeg');
    let blob: Blob;
    try {
      blob = type === 'image/png' ? await toSmallPng(canvas, colors) : await canvasToBlob(canvas, type, quality);
    } finally {
      canvas.width = canvas.height = 0; // Frees the pixels now; phones run out of canvas memory quickly.
    }
    // Browsers that cannot write WebP hand back a PNG without saying so.
    if (blob.type !== type) throw new Error('This browser cannot save WebP pictures. Choose JPG instead.');

    if (scale === 1 && type === file.type && blob.size >= file.size) {
      return { blob: file, name: file.name, width, height, keptOriginal: true };
    }
    return { blob, name: `${baseName(file.name)}-compressed.${EXT[type]}`, width, height, keptOriginal: false };
  } finally {
    img.close();
  }
}

/** Two photos can share a name; a ZIP cannot hold both under it. */
export function uniqueNames(names: string[]): string[] {
  const used = new Set<string>();
  return names.map((name) => {
    const dot = name.lastIndexOf('.');
    const [base, ext] = dot > 0 ? [name.slice(0, dot), name.slice(dot)] : [name, ''];
    let candidate = name;
    for (let n = 2; used.has(candidate.toLowerCase()); n++) candidate = `${base}-${n}${ext}`;
    used.add(candidate.toLowerCase());
    return candidate;
  });
}
