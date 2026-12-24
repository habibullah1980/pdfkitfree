/** Reads image files as bytes, to decide how they can safely go into a PDF. Runs anywhere, no DOM. */

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const CRC_TABLE = Uint32Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});

export function crc32(bytes: Uint8Array, start: number, end: number): number {
  let c = 0xffffffff;
  for (let i = start; i < end; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function viewOf(bytes: Uint8Array): DataView {
  return new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
}

/** The real file type. Names are often wrong, for example a PNG saved as .jpg. */
export function sniffImageType(bytes: Uint8Array): 'jpg' | 'png' | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (PNG_SIGNATURE.every((b, i) => bytes[i] === b)) return 'png';
  return null;
}

/**
 * True when every chunk up to IEND is present and matches its checksum.
 * Browsers still show a half-downloaded PNG, but pdf-lib loops forever on one.
 */
export function isPngIntact(bytes: Uint8Array): boolean {
  const view = viewOf(bytes);
  let pos = PNG_SIGNATURE.length;
  while (pos + 12 <= bytes.length) {
    const dataEnd = pos + 8 + view.getUint32(pos);
    if (dataEnd + 4 > bytes.length) return false;
    if (crc32(bytes, pos + 4, dataEnd) !== view.getUint32(dataEnd)) return false;
    if (view.getUint32(pos + 4) === 0x49454e44 /* IEND */) return true;
    pos = dataEnd + 4;
  }
  return false;
}

/** The Exif rotation tag, 1 to 8. 1 means upright, and is also the answer when there is no usable tag. */
export function readJpegOrientation(bytes: Uint8Array): number {
  const view = viewOf(bytes);
  try {
    let pos = 2;
    while (view.getUint8(pos) === 0xff) {
      const marker = view.getUint8(pos + 1);
      if (marker === 0xff) {
        pos += 1; // fill byte
        continue;
      }
      if (marker === 0xda || marker === 0xd9) break; // image data starts, no tag found
      const isExif = marker === 0xe1 && view.getUint32(pos + 4) === 0x45786966 && view.getUint16(pos + 8) === 0;
      if (isExif) {
        const tiff = pos + 10;
        const little = view.getUint16(tiff) === 0x4949;
        const ifd = tiff + view.getUint32(tiff + 4, little);
        const count = view.getUint16(ifd, little);
        for (let i = 0; i < count; i++) {
          const entry = ifd + 2 + i * 12;
          if (view.getUint16(entry, little) === 0x0112) {
            const value = view.getUint16(entry + 8, little);
            return value >= 1 && value <= 8 ? value : 1;
          }
        }
        return 1;
      }
      pos += 2 + view.getUint16(pos + 2);
    }
  } catch {
    // Cut off or malformed: treat as upright, as browsers do.
  }
  return 1;
}

export type ImageEmbedPlan = 'jpg' | 'png' | 'redraw' | 'damaged';

/**
 * How to put an image into a PDF: embed its bytes as 'jpg' or 'png' with no quality loss,
 * 'redraw' it through a canvas first, or refuse it as 'damaged'.
 */
export function planImageEmbed(bytes: Uint8Array): ImageEmbedPlan {
  const type = sniffImageType(bytes);
  if (type === 'png') return isPngIntact(bytes) ? 'png' : 'damaged';
  // PDFs ignore the rotation tag, so a tagged photo has to be drawn upright.
  if (type === 'jpg') return readJpegOrientation(bytes) === 1 ? 'jpg' : 'redraw';
  return 'redraw';
}
