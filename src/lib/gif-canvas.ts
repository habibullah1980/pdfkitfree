import { GifFrames, GifWriter, hasTransparency, mergeDelays, readGifInfo, type GifInfo } from '@/lib/gif';

/** GIF work that needs a canvas. Everything happens in the visitor's browser. */

export const MAX_GIF_BYTES = 100 * 1024 * 1024;
export const nextTick = () => new Promise<void>((r) => setTimeout(r, 0));

export function makeCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Your browser blocked image editing.');
  ctx.imageSmoothingQuality = 'high';
  return { canvas, ctx };
}

export async function openGif(file: File): Promise<{ bytes: Uint8Array; info: GifInfo }> {
  if (file.size > MAX_GIF_BYTES) throw new Error('This GIF is over 100 MB, which is too much for most browsers.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  return { bytes, info: readGifInfo(bytes) };
}

export interface ShrinkOptions {
  colors: number;
  tolerance: number;
  /** 1 keeps the size, 0.5 halves the width and height. */
  scale: number;
  /** 1 keeps every frame, 2 every second one. */
  step: number;
}

/** Returns null when `stopped` says so. */
export async function shrinkGif(
  bytes: Uint8Array,
  info: GifInfo,
  o: ShrinkOptions,
  onProgress: (percent: number) => void,
  stopped: () => boolean
): Promise<{ bytes: Uint8Array; width: number; height: number; frames: number } | null> {
  let transparent = false;
  let seen = 0;
  const scan = new GifFrames(bytes);
  for (let f = scan.next(); f; f = scan.next()) {
    if (hasTransparency(f.pixels)) {
      transparent = true;
      break;
    }
    if (++seen % 10 === 0) {
      await nextTick();
      if (stopped()) return null;
    }
  }

  const width = Math.max(1, Math.round(info.width * o.scale));
  const height = Math.max(1, Math.round(info.height * o.scale));
  const from = makeCanvas(info.width, info.height);
  const to = makeCanvas(width, height);
  const delays = mergeDelays(info.delays, o.step);
  const writer = new GifWriter(width, height, { colors: o.colors, tolerance: o.tolerance, loops: info.loops, transparent });
  const frames = new GifFrames(bytes);
  let i = 0;
  for (let f = frames.next(); f; f = frames.next()) {
    const { pixels } = f;
    if (i % o.step === 0) {
      let frame = pixels;
      if (o.scale !== 1) {
        from.ctx.putImageData(new ImageData(new Uint8ClampedArray(pixels), info.width, info.height), 0, 0);
        to.ctx.clearRect(0, 0, width, height);
        to.ctx.drawImage(from.canvas, 0, 0, width, height);
        frame = to.ctx.getImageData(0, 0, width, height).data;
      }
      writer.add(frame, delays[i / o.step]);
      onProgress(Math.round(((i + 1) / info.delays.length) * 100));
      await nextTick();
      if (stopped()) return null;
    }
    i++;
  }
  const out = writer.finish();
  return { bytes: out, width, height, frames: writer.frames };
}

/** Saves a GIF as an H.264 MP4. Returns null when `stopped` says so. */
export async function gifToMp4(
  bytes: Uint8Array,
  info: GifInfo,
  o: { width: number; height: number; repeat: number; background: string },
  onProgress: (percent: number) => void,
  stopped: () => boolean
): Promise<Blob | null> {
  const mb = await import('mediabunny');
  const quality = mb.QUALITY_HIGH;
  if (!(await mb.canEncodeVideo('avc', { width: o.width, height: o.height, quality }))) {
    throw new Error('This browser cannot make MP4 videos. Please use a current version of Chrome, Edge or Safari.');
  }
  const from = makeCanvas(info.width, info.height);
  const to = makeCanvas(o.width, o.height);
  const target = new mb.BufferTarget();
  const output = new mb.Output({ format: new mb.Mp4OutputFormat({ fastStart: 'in-memory' }), target });
  const source = new mb.CanvasSource(to.canvas, { codec: 'avc', quality });
  output.addVideoTrack(source);
  await output.start();
  const total = info.delays.length * o.repeat;
  let at = 0;
  let done = 0;
  for (let round = 0; round < o.repeat; round++) {
    const frames = new GifFrames(bytes);
    for (let f = frames.next(); f; f = frames.next()) {
      const { pixels, delay } = f;
      if (stopped()) {
        await output.cancel();
        return null;
      }
      from.ctx.putImageData(new ImageData(new Uint8ClampedArray(pixels), info.width, info.height), 0, 0);
      to.ctx.fillStyle = o.background;
      to.ctx.fillRect(0, 0, o.width, o.height);
      to.ctx.drawImage(from.canvas, 0, 0, o.width, o.height);
      await source.add(at / 1000, delay / 1000);
      at += delay;
      onProgress(Math.round((++done / total) * 100));
      if (done % 5 === 0) await nextTick();
    }
  }
  await output.finalize();
  return new Blob([target.buffer!], { type: 'video/mp4' });
}
