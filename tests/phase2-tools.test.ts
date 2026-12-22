import assert from 'node:assert/strict';
import { PDFDocument } from 'pdf-lib';
import { TOOLS } from '../src/lib/tools';
import { TOOL_SEO_DATA } from '../src/lib/tool-content';
import {
  detectImageInputFormat,
  getAvailableOutputFormats,
  buildImageScanPdf,
  validateTrimRange,
  getRotatedVideoDimensions,
  computeFrameTimestamps,
} from '../src/lib/phase2-tools';

// Valid 1x1 PNG
const TINY_PNG = Uint8Array.from(
  Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  )
);

async function run() {
  // Group A & B: Image format detection & output options
  assert.equal(detectImageInputFormat('photo.JPG', 'image/jpeg'), 'jpg');
  assert.equal(detectImageInputFormat('logo.png', 'image/png'), 'png');
  assert.equal(detectImageInputFormat('pic.webp', 'image/webp'), 'webp');
  assert.equal(detectImageInputFormat('iphone.HEIC', ''), 'heic');

  const pngOuts = getAvailableOutputFormats('png').map((f) => f.ext);
  assert.deepEqual(pngOuts, ['jpg', 'webp']);
  const jpgOuts = getAvailableOutputFormats('jpg').map((f) => f.ext);
  assert.deepEqual(jpgOuts, ['png', 'webp']);

  // Group B: Image to PDF Scanner
  const scanPdfBytes = await buildImageScanPdf(
    [
      { bytes: TINY_PNG, kind: 'png', width: 800, height: 600 },
      { bytes: TINY_PNG, kind: 'png', width: 600, height: 800 },
    ],
    { pageSize: 'a4', orientation: 'auto', marginPt: 36 }
  );
  const scanDoc = await PDFDocument.load(scanPdfBytes);
  assert.equal(scanDoc.getPageCount(), 2);
  assert.ok(scanDoc.getPage(0).getWidth() > scanDoc.getPage(0).getHeight()); // landscape image -> landscape A4
  assert.ok(scanDoc.getPage(1).getHeight() > scanDoc.getPage(1).getWidth()); // portrait image -> portrait A4

  await assert.rejects(() => buildImageScanPdf([], { pageSize: 'a4', orientation: 'auto', marginPt: 0 }));

  // Group C & D: Video helpers
  assert.equal(validateTrimRange(0, 5, 10).valid, true);
  assert.equal(validateTrimRange(5, 5, 10).valid, false);
  assert.equal(validateTrimRange(-1, 5, 10).valid, false);
  assert.equal(validateTrimRange(0, 150, 200, 120).valid, false);

  assert.deepEqual(getRotatedVideoDimensions(1920, 1080, 90), { width: 1080, height: 1920 });
  assert.deepEqual(getRotatedVideoDimensions(1920, 1080, 180), { width: 1920, height: 1080 });
  assert.deepEqual(getRotatedVideoDimensions(1920, 1080, 270), { width: 1080, height: 1920 });

  const ts = computeFrameTimestamps(10, 4);
  assert.deepEqual(ts, [2, 4, 6, 8]);

  // Every tool in TOOLS has dedicated custom SEO copy (no generic fallback)
  const missingSeo = TOOLS.filter((t) => !TOOL_SEO_DATA[t.slug]).map((t) => t.slug);
  assert.deepEqual(missingSeo, [], `Missing custom TOOL_SEO_DATA for: ${missingSeo.join(', ')}`);

  console.log('ALL PHASE 2 UNIT TESTS PASSED');
}

run();
