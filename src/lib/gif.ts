import { GIFEncoder, applyPalette, quantize, type Palette } from 'gifenc';
import { GifReader } from 'omggif';

/** Reading and writing animated GIFs. Plain arrays only, so it also runs in the tests. */

export interface GifInfo {
  width: number;
  height: number;
  /** How long each frame shows, in milliseconds. */
  delays: number[];
  seconds: number;
  /** null = plays once, 0 = forever. */
  loops: number | null;
}

const MAX_GIF_PIXELS = 16_000_000;

function openReader(bytes: Uint8Array): GifReader {
  let reader: GifReader;
  try {
    reader = new GifReader(bytes);
  } catch {
    throw new Error('This file could not be read as a GIF. It may be damaged or only be named .gif.');
  }
  if (reader.numFrames() === 0) throw new Error('This GIF has no pictures in it.');
  if (reader.width * reader.height > MAX_GIF_PIXELS) throw new Error('This GIF is too large for your browser. The limit is 16 million pixels per frame.');
  return reader;
}

/** Browsers show frames without a usable delay for a tenth of a second. */
const frameDelay = (hundredths: number) => (hundredths < 2 ? 100 : hundredths * 10);

export function readGifInfo(bytes: Uint8Array): GifInfo {
  const reader = openReader(bytes);
  const delays = Array.from({ length: reader.numFrames() }, (_, i) => frameDelay(reader.frameInfo(i).delay));
  return { width: reader.width, height: reader.height, delays, seconds: delays.reduce((a, b) => a + b, 0) / 1000, loops: reader.loopCount() };
}

/** Gives every frame as the full picture the viewer sees. */
export class GifFrames {
  private reader: GifReader;
  private pixels: Uint8ClampedArray;
  private at = 0;
  /** Puts the picture back to how the next frame expects it. */
  private tidy: () => void = () => {};

  constructor(bytes: Uint8Array) {
    this.reader = openReader(bytes);
    this.pixels = new Uint8ClampedArray(this.reader.width * this.reader.height * 4);
  }

  /** null after the last frame. The pixels are reused by the next call: copy them to keep them. */
  next(): { pixels: Uint8ClampedArray; delay: number } | null {
    const { reader, pixels } = this;
    this.tidy();
    this.tidy = () => {};
    if (this.at >= reader.numFrames()) return null;
    const info = reader.frameInfo(this.at);
    const before = info.disposal === 3 ? pixels.slice() : null;
    try {
      reader.decodeAndBlitFrameRGBA(this.at, pixels);
    } catch {
      throw new Error(`Frame ${this.at + 1} of this GIF is damaged.`);
    }
    this.at++;
    if (before) this.tidy = () => pixels.set(before);
    if (info.disposal === 2) {
      this.tidy = () => {
        const right = Math.min(info.x + info.width, reader.width);
        const bottom = Math.min(info.y + info.height, reader.height);
        for (let y = info.y; y < bottom; y++) pixels.fill(0, (y * reader.width + info.x) * 4, (y * reader.width + right) * 4);
      };
    }
    return { pixels, delay: frameDelay(info.delay) };
  }
}

export function hasTransparency(pixels: Uint8ClampedArray): boolean {
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] < 128) return true;
  return false;
}

export interface GifWriterOptions {
  /** 2 to 256. One is kept for "no change" or "see-through". */
  colors: number;
  /** How far a colour may be off (0 to 255). Smaller changes between frames and neighbours are ignored. */
  tolerance: number;
  /** null = play once, 0 = forever. */
  loops: number | null;
  /** True when any frame has see-through parts. Then every frame is stored whole. */
  transparent: boolean;
}

/**
 * Writes a GIF that stores only the pixels that changed since the frame before,
 * which is what makes the file small.
 */
export class GifWriter {
  private gif = GIFEncoder();
  private last: Uint8ClampedArray | null = null;
  private pending: { index: Uint8Array; palette: Palette; delay: number } | null = null;
  frames = 0;

  constructor(
    private width: number,
    private height: number,
    private options: GifWriterOptions
  ) {}

  add(pixels: Uint8ClampedArray, delay: number) {
    const { transparent, tolerance } = this.options;
    const total = this.width * this.height;
    const last = this.last;
    const kept = new Uint8ClampedArray(total * 4);
    const where = new Uint32Array(total);
    let count = 0;
    for (let p = 0; p < total; p++) {
      const i = p * 4;
      if (transparent) {
        if (pixels[i + 3] < 128) continue;
      } else if (
        last &&
        Math.abs(pixels[i] - last[i]) <= tolerance &&
        Math.abs(pixels[i + 1] - last[i + 1]) <= tolerance &&
        Math.abs(pixels[i + 2] - last[i + 2]) <= tolerance
      ) {
        continue;
      }
      const o = count * 4;
      kept[o] = pixels[i];
      kept[o + 1] = pixels[i + 1];
      kept[o + 2] = pixels[i + 2];
      kept[o + 3] = 255;
      where[count++] = p;
    }

    if (count === 0 && this.pending && !transparent) {
      this.pending.delay += delay;
      return;
    }
    this.flush();

    const index = new Uint8Array(total);
    let palette: Palette = [[0, 0, 0]];
    if (count > 0) {
      const used = kept.slice(0, count * 4);
      const colors = quantize(used, Math.max(1, this.options.colors - 1)).slice(0, 255);
      const mapped = applyPalette(used, colors);
      palette = [[0, 0, 0], ...colors];
      for (let n = 0; n < count; n++) {
        // Repeating the colour to the left where it is close enough gives long runs, which GIF stores in very little room.
        if (tolerance > 0 && n > 0 && where[n] === where[n - 1] + 1 && where[n] % this.width !== 0) {
          const left = colors[mapped[n - 1]];
          const i = n * 4;
          if (Math.abs(left[0] - used[i]) <= tolerance && Math.abs(left[1] - used[i + 1]) <= tolerance && Math.abs(left[2] - used[i + 2]) <= tolerance) mapped[n] = mapped[n - 1];
        }
        index[where[n]] = mapped[n] + 1;
      }
    }
    if (!transparent) {
      // Compared with what was last written, so slow changes cannot add up unseen.
      if (!this.last) this.last = pixels.slice();
      else {
        for (let n = 0; n < count; n++) {
          const to = where[n] * 4;
          this.last[to] = kept[n * 4];
          this.last[to + 1] = kept[n * 4 + 1];
          this.last[to + 2] = kept[n * 4 + 2];
        }
      }
    }
    this.pending = { index, palette, delay };
  }

  private flush() {
    if (!this.pending) return;
    const { index, palette, delay } = this.pending;
    const { transparent, loops } = this.options;
    this.gif.writeFrame(index, this.width, this.height, { palette, delay, repeat: loops ?? -1, transparent: true, dispose: transparent ? 2 : 1 });
    this.frames++;
    this.pending = null;
  }

  finish(): Uint8Array {
    this.flush();
    this.gif.finish();
    return this.gif.bytes();
  }
}

/** Keeps every `step`-th frame and gives it the time of the ones left out. */
export function mergeDelays(delays: number[], step: number): number[] {
  const out: number[] = [];
  delays.forEach((d, i) => {
    if (i % step === 0) out.push(d);
    else out[out.length - 1] += d;
  });
  return out;
}

/** The size of a GIF as a video: even numbers, not below `min` and not above `max` pixels. */
export function videoSize(width: number, height: number, min = 240, max = 1920): { width: number; height: number } {
  const up = Math.max(1, Math.ceil(min / Math.min(width, height)));
  const scale = Math.min(up, max / Math.max(width, height));
  const even = (n: number) => Math.max(2, Math.round((n * scale) / 2) * 2);
  return { width: even(width), height: even(height) };
}

/** Where a picture goes on a canvas: whole with borders, or filling it with the edges cut off. */
export function placePicture(w: number, h: number, boxW: number, boxH: number, fill: boolean) {
  const scale = fill ? Math.max(boxW / w, boxH / h) : Math.min(boxW / w, boxH / h);
  return { x: (boxW - w * scale) / 2, y: (boxH - h * scale) / 2, w: w * scale, h: h * scale };
}
