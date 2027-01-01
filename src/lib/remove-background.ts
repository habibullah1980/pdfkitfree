import type { DecodedImage } from '@/lib/image-decode';

/**
 * Finds the subject of a photo with the U²-Netp model (Apache-2.0, public/models), which runs
 * in the browser. The photo is never uploaded.
 */

/** Side of the square picture the model looks at. */
const MODEL_SIDE = 320;
/** Longest side of the mask. The edges are fitted to the photo at this size. */
const MASK_SIDE = 1024;

interface Tensor {
  data: Float32Array;
}
interface Session {
  inputNames: readonly string[];
  outputNames: readonly string[];
  run(feeds: Record<string, Tensor>): Promise<Record<string, Tensor>>;
}
interface Ort {
  env: { wasm: { wasmPaths: string; numThreads: number; proxy: boolean } };
  Tensor: new (type: 'float32', data: Float32Array, dims: number[]) => Tensor;
  InferenceSession: { create(model: Uint8Array, options: { executionProviders: string[] }): Promise<Session> };
}

let engine: Promise<{ ort: Ort; session: Session }> | null = null;

/** Loads the engine and the model once per visit, about 5 MB of model and 4 MB of engine. */
function loadEngine() {
  engine ??= (async () => {
    // Served as a plain file (see scripts/copy-tool-assets.mjs), because the engine loads its own parts next to it.
    const url = '/ort/ort.wasm.min.mjs';
    const ort = (await import(/* webpackIgnore: true */ url)) as Ort;
    ort.env.wasm.wasmPaths = '/ort/';
    ort.env.wasm.numThreads = 1;
    // Runs in a worker, so the page keeps responding.
    ort.env.wasm.proxy = true;
    const res = await fetch('/models/u2netp.onnx');
    if (!res.ok) throw new Error('Model not found');
    const session = await ort.InferenceSession.create(new Uint8Array(await res.arrayBuffer()), { executionProviders: ['wasm'] });
    return { ort, session };
  })();
  engine.catch(() => {
    engine = null; // So the next press tries again.
  });
  return engine;
}

function pixels(img: DecodedImage, w: number, h: number) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Your browser blocked image editing.');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img.source, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  canvas.width = canvas.height = 0;
  return data;
}

/** Colours as the model was trained on them: one plane per channel, scaled by the brightest value. */
export function toModelInput(rgba: Uint8ClampedArray): Float32Array {
  const n = rgba.length / 4;
  let max = 1;
  for (let i = 0; i < rgba.length; i++) if (i % 4 !== 3 && rgba[i] > max) max = rgba[i];
  const mean = [0.485, 0.456, 0.406];
  const std = [0.229, 0.224, 0.225];
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) out[c * n + i] = (rgba[i * 4 + c] / max - mean[c]) / std[c];
  return out;
}

/** Mean of the square around each pixel, in time that does not depend on the radius. */
function boxMean(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const pass = (input: Float32Array, length: number, lines: number, step: number, lineStep: number) => {
    const out = new Float32Array(input.length);
    for (let l = 0; l < lines; l++) {
      const base = l * lineStep;
      let sum = 0;
      for (let i = 0; i < Math.min(r, length); i++) sum += input[base + i * step];
      for (let i = 0; i < length; i++) {
        if (i + r < length) sum += input[base + (i + r) * step];
        if (i - r - 1 >= 0) sum -= input[base + (i - r - 1) * step];
        out[base + i * step] = sum / (Math.min(length - 1, i + r) - Math.max(0, i - r) + 1);
      }
    }
    return out;
  };
  return pass(pass(src, w, h, 1, w), h, w, w, 1);
}

/** Guided filter: moves the soft edge of the mask to the nearest edge in the photo. */
export function fitMaskToEdges(mask: Float32Array, grey: Float32Array, w: number, h: number, r: number, eps = 0.0004): Float32Array {
  const mean = (a: Float32Array) => boxMean(a, w, h, r);
  const product = (a: Float32Array, b: Float32Array) => a.map((v, i) => v * b[i]);
  const mI = mean(grey);
  const mP = mean(mask);
  const mIP = mean(product(grey, mask));
  const mII = mean(product(grey, grey));
  const a = mI.map((m, i) => (mIP[i] - m * mP[i]) / (mII[i] - m * m + eps));
  const b = mP.map((m, i) => m - a[i] * mI[i]);
  const mA = mean(a);
  const mB = mean(b);
  return grey.map((g, i) => Math.min(1, Math.max(0, mA[i] * g + mB[i])));
}

/** Enlarges the square model answer to w × h. */
export function enlarge(src: Float32Array, side: number, w: number, h: number): Float32Array {
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const fy = Math.min(side - 1, Math.max(0, ((y + 0.5) * side) / h - 0.5));
    const y0 = Math.floor(fy);
    const y1 = Math.min(side - 1, y0 + 1);
    for (let x = 0; x < w; x++) {
      const fx = Math.min(side - 1, Math.max(0, ((x + 0.5) * side) / w - 0.5));
      const x0 = Math.floor(fx);
      const x1 = Math.min(side - 1, x0 + 1);
      const top = src[y0 * side + x0] * (1 - fx + x0) + src[y0 * side + x1] * (fx - x0);
      const low = src[y1 * side + x0] * (1 - fx + x0) + src[y1 * side + x1] * (fx - x0);
      out[y * w + x] = top * (1 - fy + y0) + low * (fy - y0);
    }
  }
  return out;
}

/** A canvas whose opacity is 1 on the subject and 0 on the background. */
export async function findSubject(img: DecodedImage): Promise<HTMLCanvasElement> {
  let loaded: Awaited<ReturnType<typeof loadEngine>>;
  try {
    loaded = await loadEngine();
  } catch {
    throw new Error('The background remover could not start. Check your connection, and use a current version of Chrome, Edge, Firefox or Safari (16.4 or later).');
  }
  const { ort, session } = loaded;
  const input = new ort.Tensor('float32', toModelInput(pixels(img, MODEL_SIDE, MODEL_SIDE)), [1, 3, MODEL_SIDE, MODEL_SIDE]);
  const raw = (await session.run({ [session.inputNames[0]]: input }))[session.outputNames[0]].data;
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of Array.from(raw)) {
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  if (hi < 0.3) throw new Error('No clear subject was found in this picture. Try one where a person, animal or object stands out from the background.');
  const answer = Float32Array.from(raw, (v) => (v - lo) / (hi - lo || 1));

  const scale = Math.min(1, MASK_SIDE / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));
  const rgba = pixels(img, w, h);
  const grey = new Float32Array(w * h);
  for (let i = 0; i < grey.length; i++) grey[i] = (0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2]) / 255;
  const fitted = fitMaskToEdges(enlarge(answer, MODEL_SIDE, w, h), grey, w, h, Math.max(2, Math.round(Math.max(w, h) / 128)));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Your browser blocked image editing.');
  const data = ctx.createImageData(w, h);
  // Faint leftovers become clear and nearly solid parts become solid.
  for (let i = 0; i < fitted.length; i++) data.data[i * 4 + 3] = Math.min(1, Math.max(0, (fitted[i] - 0.12) / 0.76)) * 255;
  ctx.putImageData(data, 0, 0);
  return canvas;
}
