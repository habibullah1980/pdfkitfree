import assert from 'node:assert/strict';
import { PDFArray, PDFDict, PDFDocument, PDFHexString, PDFName, PDFNumber, PDFRawStream, PDFRef, PDFString, decodePDFRawStream, degrees, rgb } from 'pdf-lib';
import { exceedsClipLimit, validateTrimRange } from '../src/lib/phase2-tools';
import { countFormFields, getVisibleBox } from '../src/lib/pdf-page-geometry';
import { createBookletPdf, resizePdfPages } from '../src/lib/pdf-phase1';
import { finalizeRecording, finalizeWebm } from '../src/lib/webm-finalize';

/* ---------------------------- WebM length ---------------------------- */

const el = (id: number[], data: number[]) => [...id, 0x40 | (data.length >> 8), data.length & 255, ...data];
const live = (id: number[], data: number[]) => [...id, 0x01, 255, 255, 255, 255, 255, 255, 255, ...data];
const CLUSTER = [0x1f, 0x43, 0xb6, 0x75];
const payload = (n: number) => [n, n, n, n];
const simple = (track: number, ms: number, key: boolean, n: number) =>
  el([0xa3], [0x80 | track, ms >> 8, ms & 255, key ? 0x80 : 0, ...payload(n)]);

/** What MediaRecorder writes: unknown sizes, no Duration, no index. */
function liveRecording(): Uint8Array {
  const info = el([0x15, 0x49, 0xa9, 0x66], el([0x2a, 0xd7, 0xb1], [0x0f, 0x42, 0x40]));
  const track = (n: number, type: number) => el([0xae], [...el([0xd7], [n]), ...el([0x83], [type])]);
  const tracks = el([0x16, 0x54, 0xae, 0x6b], [...track(1, 2), ...track(2, 1)]);
  const first = live(CLUSTER, [...el([0xe7], [0]), ...simple(1, 0, true, 1), ...simple(2, 0, true, 2), ...simple(2, 33, false, 3), ...simple(1, 60, true, 6)]);
  const lastFrame = el([0xa0], [...el([0xa1], [0x82, 0, 40, 0, ...payload(5)]), ...el([0x9b], [20])]);
  const second = live(CLUSTER, [...el([0xe7], [0x07, 0xd0]), ...simple(1, 0, true, 4), ...lastFrame]);
  return new Uint8Array([
    ...el([0x1a, 0x45, 0xdf, 0xa3], el([0x42, 0x82], Array.from(Buffer.from('webm')))),
    ...live([0x18, 0x53, 0x80, 0x67], [...info, ...tracks, ...first, ...second]),
  ]);
}

async function testWebm() {
  const input = liveRecording();
  const fixed = finalizeWebm(input);
  assert.ok(fixed);
  assert.equal(fixed.durationSec, 2.06, 'Last frame starts at 2.040 s and lasts 0.020 s; audio ends at the same time');

  const out = Buffer.concat(fixed.parts);
  const at = out.indexOf(Buffer.from([0x44, 0x89]));
  assert.ok(at > 0, 'A Duration element is written');
  assert.equal(out.readDoubleBE(at + 10), 2060);
  for (let n = 1; n <= 6; n++) assert.ok(out.includes(Buffer.from(payload(n))), `Block ${n} is copied`);

  const segmentData = out.indexOf(Buffer.from([0x18, 0x53, 0x80, 0x67])) + 12;
  assert.equal(out.readUInt32BE(segmentData - 4), out.length - segmentData, 'Segment size is real');
  let cue = out.indexOf(Buffer.from([0xf1, 0x01, 0, 0, 0, 0, 0, 0, 8]));
  let cues = 0;
  while (cue > 0) {
    const position = out.readUInt32BE(cue + 13);
    assert.deepEqual(Array.from(out.subarray(segmentData + position, segmentData + position + 4)), CLUSTER);
    cues++;
    cue = out.indexOf(Buffer.from([0xf1, 0x01, 0, 0, 0, 0, 0, 0, 8]), cue + 1);
  }
  assert.equal(cues, 2, 'Every cluster that starts with a keyframe can be seeked to');

  const again = finalizeWebm(new Uint8Array(out));
  assert.equal(again?.durationSec, 2.06);
  assert.deepEqual(Buffer.concat(again?.parts ?? []), out, 'A finished file does not change');

  assert.ok(finalizeWebm(input.subarray(0, input.length - 5)), 'A cut-off last block is dropped');
  assert.equal(finalizeWebm(new Uint8Array(0)), null);
  assert.equal(finalizeWebm(new Uint8Array(200).fill(7)), null);
  const mp4 = new Blob(['not webm'], { type: 'video/mp4' });
  assert.equal(await finalizeRecording(mp4), mp4);

  assert.equal(exceedsClipLimit(120.06), false, 'A clip trimmed to the 120 s limit fits the other tools');
  assert.equal(exceedsClipLimit(125), true);
  assert.equal(validateTrimRange(0, 3.1, 3.05).valid, true, 'The default end is rounded to 0.1 s');
}

/* ------------------------- Crop boxes and forms ------------------------- */

type Box = [number, number, number, number];

async function makePdf(media: Box, crop: Box | null, rotation = 0) {
  const doc = await PDFDocument.create();
  const page = doc.addPage([600, 800]);
  page.drawText('VISIBLE', { x: 200, y: 400, color: rgb(0, 0, 0) });
  const form = doc.getForm();
  const add = (name: string, x: number, width: number) => {
    const field = form.createTextField(name);
    field.setText(name);
    field.addToPage(page, { x, y: 300, width, height: 20 });
    field.setFontSize(10);
  };
  add('inside', 200, 100);
  add('edge', 50, 100);
  add('outside', 10, 40);
  form.updateFieldAppearances();
  page.node.set(PDFName.of('MediaBox'), doc.context.obj(media));
  if (crop) page.node.set(PDFName.of('CropBox'), doc.context.obj(crop));
  page.setRotation(degrees(rotation));
  doc.catalog.set(PDFName.of('OpenAction'), doc.context.obj([page.ref, 'XYZ', 100, 700, null]));
  return doc.save();
}

const numbers = (array: PDFArray) => array.asArray().map((n) => Math.round((n as PDFNumber).asNumber() * 100) / 100);

function widgets(doc: PDFDocument): Record<string, PDFDict> {
  const out: Record<string, PDFDict> = {};
  for (const field of doc.getForm().getFields()) out[field.getName()] = field.acroField.getWidgets()[0].dict;
  return out;
}

/** BBox of the form that holds the old page content: what viewers clip to. */
function contentClips(doc: PDFDocument): number[][] {
  const clips: number[][] = [];
  for (const [, object] of doc.context.enumerateIndirectObjects()) {
    if (!(object instanceof PDFRawStream) || !object.dict.has(PDFName.of('BBox'))) continue;
    if (Buffer.from(decodePDFRawStream(object).decode()).includes('56495349424C45')) {
      clips.push(numbers(object.dict.lookup(PDFName.of('BBox'), PDFArray)));
    }
  }
  return clips;
}

async function testCrop() {
  const crop: Box = [100, 100, 500, 700];
  const cases: Array<[string, Box, Box | null]> = [
    ['crop inside media', [0, 0, 600, 800], crop],
    ['media with its own origin, no crop', crop, null],
    ['negative media origin', [-50, -50, 700, 900], crop],
    ['crop larger than media', crop, [-100, -100, 900, 900]],
    ['corners in reverse order', [600, 800, 0, 0], [500, 700, 100, 100]],
  ];
  for (const [label, media, cropBox] of cases) {
    for (const rotation of [0, 90, 180, 270]) {
      const bytes = await makePdf(media, cropBox, rotation);
      const box = getVisibleBox((await PDFDocument.load(bytes)).getPage(0));
      assert.deepEqual([box.left, box.bottom, box.right, box.top], crop, label);

      for (const mode of ['fit', 'stretch'] as const) {
        const doc = await PDFDocument.load(await resizePdfPages(bytes, 400, 1200, mode));
        const page = doc.getPage(0);
        const sideways = rotation % 180 === 90;
        const expected = sideways ? [1200, 400] : [400, 1200];
        assert.deepEqual([page.getWidth(), page.getHeight()], expected, `${label} ${rotation} ${mode}`);
        assert.deepEqual(page.getCropBox(), page.getMediaBox());
        assert.equal(page.getRotation().angle, rotation);
        assert.deepEqual(contentClips(doc), [crop], `${label}: old content is clipped to the visible box`);

        const [sx, sy] =
          mode === 'stretch'
            ? [expected[0] / 400, expected[1] / 600]
            : new Array(2).fill(Math.min(expected[0] / 400, expected[1] / 600));
        const x = (v: number) => Math.round(((v - 300) * sx + expected[0] / 2) * 100) / 100;
        const y = (v: number) => Math.round(((v - 400) * sy + expected[1] / 2) * 100) / 100;

        const w = widgets(doc);
        assert.deepEqual(Object.keys(w), ['inside', 'edge', 'outside']);
        const rect = (name: string) => numbers(w[name].lookup(PDFName.of('Rect'), PDFArray));
        const hidden = (name: string) => ((w[name].lookup(PDFName.of('F')) as PDFNumber).asNumber() & 2) === 2;
        const inside = rect('inside');
        [x(199.5), y(299.5), x(300.5), y(320.5)].forEach((v, i) => assert.ok(Math.abs(v - inside[i]) < sx + sy));
        assert.equal(hidden('inside'), false);
        assert.ok(Math.abs(rect('edge')[0] - x(100)) < 0.02, 'A field across the crop line is cut there');
        assert.equal(hidden('edge'), false);
        assert.equal(hidden('outside'), true, 'A field in the cropped part stays hidden');

        assert.equal(doc.getForm().getTextField('inside').getText(), 'inside');
        doc.getForm().getTextField('inside').setText('typed after resizing');
        await doc.save();

        const size = Number(/([\d.]+) Tf/.exec((w.inside.lookup(PDFName.of('DA')) as PDFString).decodeText())?.[1]);
        assert.ok(Math.abs(size - 10 * Math.min(sx, sy)) < 0.01, 'Typed text follows the page scale');
        const jump = doc.catalog.lookup(PDFName.of('OpenAction'), PDFArray);
        assert.ok(jump.get(0) instanceof PDFRef);
        assert.ok(Math.abs((jump.get(2) as PDFNumber).asNumber() - x(100)) < 0.02);
        assert.ok(Math.abs((jump.get(3) as PDFNumber).asNumber() - y(700)) < 0.02);
      }

      const source = await PDFDocument.load(bytes);
      assert.equal(countFormFields(source), 3);
      const booklet = await PDFDocument.load(await createBookletPdf(bytes));
      assert.deepEqual(contentClips(booklet), [crop], `${label}: booklet`);
      assert.equal(countFormFields(booklet), 0);
      const drawn = booklet.context
        .enumerateIndirectObjects()
        .filter(([, o]) => o instanceof PDFRawStream && Buffer.from(decodePDFRawStream(o).decode()).includes('696E73696465'));
      assert.ok(drawn.length > 0, 'What was typed in the form is still on the booklet page');
    }
  }
}

async function testSharedContentAndMissingAppearance() {
  // Two pages that use the same content stream must both keep it
  const shared = await PDFDocument.load(await makePdf([0, 0, 600, 800], [100, 100, 500, 700]));
  const first = shared.getPage(0);
  const second = shared.addPage([600, 800]);
  second.node.set(PDFName.of('Contents'), first.node.get(PDFName.of('Contents')) as PDFRef);
  second.node.set(PDFName.of('Resources'), first.node.get(PDFName.of('Resources')) as PDFRef);
  const resized = await PDFDocument.load(await resizePdfPages(await shared.save(), 300, 400));
  assert.equal(contentClips(resized).length, 2);

  // A value without a stored picture is drawn; one that can't be drawn is reported, never dropped
  const bare = async (value: string) => {
    const doc = await PDFDocument.load(await makePdf([0, 0, 600, 800], null));
    for (const widget of Object.values(widgets(doc))) widget.delete(PDFName.of('AP'));
    doc.getForm().getTextField('inside').acroField.dict.set(PDFName.of('V'), PDFHexString.fromText(value));
    return doc.save({ updateFieldAppearances: false });
  };
  const booklet = await PDFDocument.load(await createBookletPdf(await bare('Zebra')));
  assert.ok(
    booklet.context
      .enumerateIndirectObjects()
      .some(([, o]) => o instanceof PDFRawStream && Buffer.from(decodePDFRawStream(o).decode()).includes('5A65627261'))
  );
  await assert.rejects(async () => createBookletPdf(await bare('رپورٹ')), /form field "inside"/);
}

async function run() {
  await testWebm();
  await testCrop();
  await testSharedContentAndMissingAppearance();
  console.log('ALL EXPORT INTEROPERABILITY TESTS PASSED');
}

run();
