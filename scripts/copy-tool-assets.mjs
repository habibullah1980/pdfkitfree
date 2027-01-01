// Copies the engines and fonts some tools load on demand into public/, so they are served
// from this site and never from a third-party CDN:
//   public/ort    the ONNX runtime (WebAssembly) that runs the background removal model
//   public/fonts  the Noto fonts that are embedded in PDFs made from text
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const from = (...parts) => path.join(root, 'node_modules', ...parts);
const noto = (pkg, file, weight) => [from('@expo-google-fonts', pkg, weight, `${file}_${weight}.ttf`), `fonts/${file}-${weight.replace(/^\d+/, '')}.ttf`];

const files = [
  ...['ort.wasm.min.mjs', 'ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm'].map((f) => [from('onnxruntime-web', 'dist', f), `ort/${f}`]),
  ...['400Regular', '700Bold', '400Regular_Italic', '700Bold_Italic'].flatMap((w) => [noto('noto-sans', 'NotoSans', w), noto('noto-serif', 'NotoSerif', w)]),
  ...['400Regular', '700Bold'].map((w) => noto('noto-sans-mono', 'NotoSansMono', w)),
];

for (const [source, target] of files) {
  if (!existsSync(source)) throw new Error(`Tool asset missing: ${source}`);
  const out = path.join(root, 'public', target);
  mkdirSync(path.dirname(out), { recursive: true });
  copyFileSync(source, out);
}
console.log(`Copied ${files.length} tool assets to public/ort and public/fonts`);
