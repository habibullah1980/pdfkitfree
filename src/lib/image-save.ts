import { canvasToBlob, isHeicFile } from '@/lib/image-decode';

export type SaveFormat = 'same' | 'jpg' | 'png' | 'webp';
const MIME = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' } as const;

export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,image/bmp,.heic,.heif,image/heic,image/heif';

export function looksLikeImage(f: File) {
  return f.type.startsWith('image/') || isHeicFile(f) || /\.(jpe?g|png|webp|gif|avif|bmp)$/i.test(f.name);
}

/** PNG and WebP stay what they are, everything else becomes JPG. */
export function resolveFormat(format: SaveFormat, file: File): keyof typeof MIME {
  if (format !== 'same') return format;
  return file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg';
}

/** Saves a canvas. Some browsers write PNG when they cannot write WebP, so the ending follows the result. */
export async function saveCanvas(canvas: HTMLCanvasElement, format: keyof typeof MIME, quality = 0.95) {
  const blob = await canvasToBlob(canvas, MIME[format], format === 'png' ? undefined : quality);
  const ext = blob.type === 'image/png' ? 'png' : blob.type === 'image/webp' ? 'webp' : 'jpg';
  return { blob, ext };
}

/** Phones refuse canvases above about 16 million pixels. */
export const MAX_PIXELS = 16_000_000;
export const safeScale = (w: number, h: number) => Math.min(1, Math.sqrt(MAX_PIXELS / (w * h)));

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
