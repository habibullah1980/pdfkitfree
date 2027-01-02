import { loadPdfLib } from '@/lib/load-pdf-lib';

/* ------------------------------------------------------------------ */
/* Group A & B: Image format detection, conversion & PDF scanner      */
/* ------------------------------------------------------------------ */

export type ImageOutputFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ImageFormatOption {
  mime: ImageOutputFormat;
  label: string;
  ext: 'jpg' | 'png' | 'webp';
  supportsTransparency: boolean;
  supportsQuality: boolean;
}

export const IMAGE_OUTPUT_FORMATS: ImageFormatOption[] = [
  { mime: 'image/jpeg', label: 'JPG (JPEG)', ext: 'jpg', supportsTransparency: false, supportsQuality: true },
  { mime: 'image/png', label: 'PNG (Lossless)', ext: 'png', supportsTransparency: true, supportsQuality: false },
  { mime: 'image/webp', label: 'WebP', ext: 'webp', supportsTransparency: true, supportsQuality: true },
];

export function detectImageInputFormat(fileName: string, mimeType: string): string {
  const mime = mimeType.toLowerCase();
  const lower = fileName.toLowerCase();
  if (mime === 'image/jpeg' || mime === 'image/jpg' || /\.(jpe?g)$/.test(lower)) return 'jpg';
  if (mime === 'image/png' || /\.png$/.test(lower)) return 'png';
  if (mime === 'image/webp' || /\.webp$/.test(lower)) return 'webp';
  if (mime === 'image/gif' || /\.gif$/.test(lower)) return 'gif';
  if (mime === 'image/bmp' || /\.bmp$/.test(lower)) return 'bmp';
  if (mime === 'image/avif' || /\.avif$/.test(lower)) return 'avif';
  if (mime === 'image/heic' || mime === 'image/heif' || /\.(heic|heif)$/.test(lower)) return 'heic';
  return 'unknown';
}

export function getAvailableOutputFormats(inputFormat: string): ImageFormatOption[] {
  return IMAGE_OUTPUT_FORMATS.filter((f) => f.ext !== inputFormat);
}

export type ScanPageSize = 'auto' | 'a4' | 'letter' | 'legal';
export type ScanOrientation = 'auto' | 'portrait' | 'landscape';

export interface ScanImageInput {
  bytes: Uint8Array;
  kind: 'png' | 'jpg';
  width: number;
  height: number;
}

export interface ScanPdfOptions {
  pageSize: ScanPageSize;
  orientation: ScanOrientation;
  marginPt: number;
}

const PAGE_DIMS_PT: Record<Exclude<ScanPageSize, 'auto'>, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
  legal: [612, 1008],
};

export async function buildImageScanPdf(
  images: ScanImageInput[],
  opts: ScanPdfOptions
): Promise<Uint8Array> {
  if (images.length === 0) {
    throw new Error('Add at least one image to create a PDF.');
  }
  const margin = Math.max(0, Math.min(144, opts.marginPt || 0));
  const { PDFDocument } = await loadPdfLib();
  const doc = await PDFDocument.create();

  for (const img of images) {
    const embedded =
      img.kind === 'png' ? await doc.embedPng(img.bytes) : await doc.embedJpg(img.bytes);

    let pageW: number;
    let pageH: number;
    if (opts.pageSize === 'auto') {
      pageW = img.width + margin * 2;
      pageH = img.height + margin * 2;
    } else {
      const [baseW, baseH] = PAGE_DIMS_PT[opts.pageSize];
      const useLandscape =
        opts.orientation === 'landscape' ||
        (opts.orientation === 'auto' && img.width > img.height);
      pageW = useLandscape ? baseH : baseW;
      pageH = useLandscape ? baseW : baseH;
    }

    const page = doc.addPage([pageW, pageH]);
    const availW = Math.max(1, pageW - margin * 2);
    const availH = Math.max(1, pageH - margin * 2);
    const scale = Math.min(availW / img.width, availH / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;

    page.drawImage(embedded, {
      x: margin + (availW - drawW) / 2,
      y: margin + (availH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  return doc.save();
}

/* ------------------------------------------------------------------ */
/* Group C & D: Video validation, rotation & timestamp helpers        */
/* ------------------------------------------------------------------ */

export const MAX_CLIP_SEC = 120;

/** Recording runs in real time, so a clip exported at the limit comes out a few frames over it. */
export function exceedsClipLimit(durationSec: number, maxClipSec = MAX_CLIP_SEC): boolean {
  return durationSec > maxClipSec + 1;
}

export function validateTrimRange(
  startSec: number,
  endSec: number,
  durationSec: number,
  maxClipSec = MAX_CLIP_SEC
): { valid: boolean; error?: string; clipDuration: number } {
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    return { valid: false, error: 'Video duration is unavailable.', clipDuration: 0 };
  }
  if (!Number.isFinite(startSec) || !Number.isFinite(endSec)) {
    return { valid: false, error: 'Start and end times must be valid numbers.', clipDuration: 0 };
  }
  if (startSec < 0 || endSec > durationSec + 0.051) {
    return { valid: false, error: 'Trim range must stay within the video duration.', clipDuration: 0 };
  }
  const clipDuration = endSec - startSec;
  if (clipDuration < 0.2) {
    return { valid: false, error: 'Selected clip must be at least 0.2 seconds long.', clipDuration: 0 };
  }
  if (clipDuration > maxClipSec) {
    return {
      valid: false,
      error: `Browser trim export is limited to ${maxClipSec} seconds per clip.`,
      clipDuration,
    };
  }
  return { valid: true, clipDuration };
}

export function getRotatedVideoDimensions(
  width: number,
  height: number,
  rotationDeg: 90 | 180 | 270
): { width: number; height: number } {
  if (rotationDeg === 90 || rotationDeg === 270) {
    return { width: height, height: width };
  }
  return { width, height };
}

export function computeFrameTimestamps(durationSec: number, count: number): number[] {
  if (!Number.isFinite(durationSec) || durationSec <= 0 || count <= 0) return [];
  const n = Math.max(1, Math.min(30, Math.floor(count)));
  if (n === 1) return [Math.min(durationSec, Math.round((durationSec / 2) * 100) / 100)];
  const step = durationSec / (n + 1);
  return Array.from({ length: n }, (_, i) => Math.round(step * (i + 1) * 100) / 100);
}

export function pickSupportedVideoMimeType(): { mimeType: string; ext: 'webm' | 'mp4' } {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') {
    return { mimeType: 'video/webm', ext: 'webm' };
  }
  const candidates: Array<{ mimeType: string; ext: 'webm' | 'mp4' }> = [
    { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp9', ext: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', ext: 'webm' },
    { mimeType: 'video/webm', ext: 'webm' },
    { mimeType: 'video/mp4', ext: 'mp4' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
  }
  return { mimeType: 'video/webm', ext: 'webm' };
}
