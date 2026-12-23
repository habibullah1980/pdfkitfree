import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import manifest from '../src/app/manifest';

/**
 * Google shows /favicon.ico (or a PNG icon) next to search results. It wants a
 * square of at least 48x48 and does not list SVG as a supported format.
 */
const read = (p: string) => fs.readFileSync(path.join(process.cwd(), p));

function pngSize(buf: Buffer) {
  assert.equal(buf.subarray(1, 4).toString('latin1'), 'PNG', 'expected a PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

// The black circle with a white triangle that Create Next App ships
const STARTER_ICON_SHA256 = '2b8ad2d33455a8f736fc3a8ebf8f0bdea8848ad4c0db48a2833bd0f9cd775932';

const ico = read('src/app/favicon.ico');
assert.notEqual(
  crypto.createHash('sha256').update(ico).digest('hex'),
  STARTER_ICON_SHA256,
  'favicon.ico is still the Create Next App icon, not the PDFKitFree logo',
);
assert.equal(ico.readUInt16LE(2), 1, 'favicon.ico must be an icon file');
const icoSizes = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
  const entry = 6 + i * 16;
  const width = ico[entry] || 256;
  assert.equal(width, ico[entry + 1] || 256, 'favicon.ico images must be square');
  const offset = ico.readUInt32LE(entry + 12);
  const image = ico.subarray(offset, offset + ico.readUInt32LE(entry + 8));
  assert.deepEqual(pngSize(image), { width, height: width });
  return width;
});
// Next.js declares the size of the first image, so 48 has to lead
assert.equal(icoSizes[0], 48, 'the 48x48 image must come first in favicon.ico');
for (const size of [16, 32]) assert.ok(icoSizes.includes(size), `favicon.ico needs a ${size}x${size} image`);

const png = pngSize(read('src/app/icon1.png'));
assert.equal(png.width, png.height, 'icon1.png must be square');
assert.ok(png.width >= 48 && png.width % 48 === 0, 'icon1.png must be a multiple of 48px');

assert.deepEqual(pngSize(read('src/app/apple-icon.png')), { width: 180, height: 180 });

for (const icon of manifest().icons ?? []) {
  const { width, height } = pngSize(read(`public${icon.src}`));
  assert.equal(`${width}x${height}`, icon.sizes, `${icon.src} does not match its declared size`);
}

console.log('favicon tests passed');
