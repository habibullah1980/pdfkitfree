import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GIFEncoder } from 'gifenc';
import { encodeMp3, encodeWav, outputName } from '../src/lib/audio-convert';
import { GifFrames, GifWriter, hasTransparency, mergeDelays, placePicture, readGifInfo, videoSize } from '../src/lib/gif';

const W = 40;
const H = 30;

/** A still two-colour background with a square that moves, optionally on a see-through ground. */
function frame(i: number, clear = false) {
  const px = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const at = (y * W + x) * 4;
      const inside = x >= i * 4 && x < i * 4 + 8 && y >= 10 && y < 18;
      if (inside) px.set([230, 30, 40, 255], at);
      else if (!clear) px.set(x < W / 2 ? [20, 60, 200, 255] : [240, 240, 240, 255], at);
    }
  }
  return px;
}

function readAll(bytes: Uint8Array) {
  const frames = new GifFrames(bytes);
  const out: { pixels: Uint8ClampedArray; delay: number }[] = [];
  for (let f = frames.next(); f; f = frames.next()) out.push({ pixels: f.pixels.slice(), delay: f.delay });
  return out;
}

function close(a: Uint8ClampedArray, b: Uint8ClampedArray, limit: number) {
  for (let i = 0; i < a.length; i += 4) {
    assert.equal(a[i + 3] >= 128, b[i + 3] >= 128, `see-through at ${i / 4}`);
    if (b[i + 3] < 128) continue;
    for (let c = 0; c < 3; c++) assert.ok(Math.abs(a[i + c] - b[i + c]) <= limit, `pixel ${i / 4}: ${a[i + c]} is not ${b[i + c]}`);
  }
}

function gifRoundTrip() {
  for (const clear of [false, true]) {
    const writer = new GifWriter(W, H, { colors: 256, tolerance: 0, loops: 0, transparent: clear });
    for (let i = 0; i < 6; i++) writer.add(frame(i, clear), 120);
    const bytes = writer.finish();
    const info = readGifInfo(bytes);
    assert.deepEqual([info.width, info.height, info.loops, info.delays.length], [W, H, 0, 6]);
    assert.ok(Math.abs(info.seconds - 0.72) < 1e-9);
    const read = readAll(bytes);
    read.forEach((f, i) => close(f.pixels, frame(i, clear), 8));
    assert.equal(hasTransparency(read[3].pixels), clear);
  }
}

function gifWriterDetails() {
  const writer = new GifWriter(W, H, { colors: 64, tolerance: 6, loops: null, transparent: false });
  writer.add(frame(0), 100);
  writer.add(frame(0), 100);
  const noisy = frame(0).map((v, i) => (i % 4 === 3 ? 255 : Math.min(255, v + 5)));
  writer.add(noisy, 100);
  writer.add(frame(1), 100);
  const bytes = writer.finish();
  assert.equal(writer.frames, 2, 'frames without a visible change are joined');
  assert.deepEqual(readGifInfo(bytes).delays, [300, 100], 'the time of joined frames is kept');
  assert.equal(readGifInfo(bytes).loops, null, 'a GIF that plays once must not start to repeat');

  // Small steps must not add up unseen.
  const fade = new GifWriter(W, H, { colors: 256, tolerance: 6, loops: 0, transparent: false });
  for (let i = 0; i <= 20; i++) fade.add(new Uint8ClampedArray(W * H * 4).map((_, k) => (k % 4 === 3 ? 255 : i * 5)), 50);
  const last = readAll(fade.finish()).pop()!;
  assert.ok(Math.abs(last.pixels[0] - 100) <= 14, `the fade ended at ${last.pixels[0]}`);

  const empty = new GifWriter(W, H, { colors: 256, tolerance: 0, loops: 0, transparent: true });
  empty.add(new Uint8ClampedArray(W * H * 4), 50);
  empty.add(frame(1, true), 50);
  assert.equal(readAll(empty.finish()).length, 2, 'an empty see-through frame is allowed');
}

/** The ways a GIF can clean up after a frame. */
function gifDisposal() {
  const make = (dispose: number) => {
    const gif = GIFEncoder();
    const palette = [[0, 0, 0], [255, 0, 0], [0, 255, 0]];
    gif.writeFrame(new Uint8Array([1, 1, 1, 1]), 2, 2, { palette, delay: 0, transparent: true, dispose: 1 });
    gif.writeFrame(new Uint8Array([2, 0, 0, 0]), 2, 2, { palette, delay: 50, transparent: true, dispose });
    gif.writeFrame(new Uint8Array([0, 2, 0, 0]), 2, 2, { palette, delay: 50, transparent: true, dispose: 1 });
    gif.finish();
    return readAll(gif.bytes());
  };
  const first = (d: number) => Array.from(make(d)[2].pixels.slice(0, 4));
  assert.deepEqual(first(1), [0, 255, 0, 255], 'kept');
  assert.deepEqual(first(2), [0, 0, 0, 0], 'cleared');
  assert.deepEqual(first(3), [255, 0, 0, 255], 'put back');
  assert.equal(make(1)[0].delay, 100, 'no delay plays as a tenth of a second, as in browsers');
}

function gifHelpers() {
  assert.throws(() => readGifInfo(new Uint8Array([1, 2, 3, 4])), /could not be read as a GIF/);
  assert.deepEqual(mergeDelays([10, 20, 30, 40, 50], 2), [30, 70, 50]);
  assert.deepEqual(videoSize(480, 271), { width: 480, height: 272 });
  assert.deepEqual(videoSize(100, 50), { width: 500, height: 250 });
  const big = videoSize(4000, 3000);
  assert.ok(big.width <= 1920 && big.width % 2 === 0 && big.height % 2 === 0);
  const strip = videoSize(2000, 10);
  assert.ok(strip.width <= 1920 && strip.height >= 2);
  assert.deepEqual(placePicture(100, 50, 100, 100, false), { x: 0, y: 25, w: 100, h: 50 });
  assert.deepEqual(placePicture(100, 50, 100, 100, true), { x: -50, y: 0, w: 200, h: 100 });
}

async function audio() {
  const rate = 44100;
  const tone = new Float32Array(rate).map((_, i) => Math.sin((i * 2 * Math.PI * 440) / rate) * 0.5);
  const wav = new DataView(await encodeWav([tone, tone.map((v) => -v)], rate).arrayBuffer());
  assert.equal(wav.byteLength, 44 + rate * 4);
  assert.equal(wav.getUint32(4, true), wav.byteLength - 8);
  assert.equal(wav.getUint16(22, true), 2);
  assert.equal(wav.getUint32(28, true), rate * 4);
  const at = 44 + 25 * 4;
  assert.equal(wav.getInt16(at, true), Math.trunc(tone[25] * 0x7fff));
  assert.ok(Math.abs(wav.getInt16(at, true) + wav.getInt16(at + 2, true)) <= 1, 'left and right must not be mixed up');

  const loud = await encodeMp3([tone], rate, 192);
  const small = await encodeMp3([tone], rate, 64);
  const head = new Uint8Array(await small.arrayBuffer());
  assert.ok(head[0] === 0xff && (head[1] & 0xe0) === 0xe0, 'an MP3 starts with a frame header');
  assert.ok(Math.abs(loud.size / small.size - 3) < 0.2, '192 kbps is three times 64 kbps');

  assert.equal(outputName('song.wav', 'mp3', []), 'song.mp3');
  assert.equal(outputName('song.MP3', 'mp3', []), 'song (1).mp3');
  assert.equal(outputName('song.flac', 'mp3', ['song.mp3']), 'song (1).mp3');
}

function pages() {
  for (const slug of ['audio-converter', 'gif-maker', 'compress-gif', 'gif-to-mp4']) {
    const source = fs.readFileSync(`src/app/${slug}/page.tsx`, 'utf8');
    const title = /const title = ['"](.+)['"];/.exec(source)?.[1] ?? '';
    const description = /const description =\s+['"](.+)['"];/.exec(source)?.[1] ?? '';
    assert.ok(title.length > 20 && title.length <= 60, `${slug} title`);
    assert.ok(description.length >= 120 && description.length <= 160, `${slug} description`);
    assert.ok(fs.existsSync(`src/app/${slug}/opengraph-image.tsx`));
  }
}

async function run() {
  gifRoundTrip();
  gifWriterDetails();
  gifDisposal();
  gifHelpers();
  await audio();
  pages();
  console.log('new-tools-3.test.ts: all checks passed');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
