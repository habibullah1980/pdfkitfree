import assert from 'node:assert/strict';
import { PDFDocument, PDFName, PDFString, degrees } from 'pdf-lib';
import { isPngIntact, planImageEmbed, readJpegOrientation } from '../src/lib/image-bytes';
import {
  extractPdfAttachments,
  getStampPlacement,
  readPdfMetadata,
  updatePdfMetadata,
} from '../src/lib/pdf-phase1';

/** SOI, optional Exif segment with an Orientation tag, then a start-of-scan marker. */
function jpegHeader(orientation?: number, littleEndian = false): Uint8Array {
  const app1: number[] = [];
  if (orientation !== undefined) {
    const u16 = (n: number) => (littleEndian ? [n & 255, n >> 8] : [n >> 8, n & 255]);
    const u32 = (n: number) => (littleEndian ? [n, 0, 0, 0] : [0, 0, 0, n]);
    const body = [
      ...Array.from(Buffer.from('Exif\0\0', 'latin1')),
      ...Array.from(Buffer.from(littleEndian ? 'II' : 'MM', 'latin1')),
      ...u16(42),
      ...u32(8),
      ...u16(1),
      ...u16(0x0112),
      ...u16(3),
      ...u32(1),
      ...u16(orientation),
      ...u16(0),
      ...u32(0),
    ];
    app1.push(0xff, 0xe1, (body.length + 2) >> 8, (body.length + 2) & 255, ...body);
  }
  return new Uint8Array([0xff, 0xd8, ...app1, 0xff, 0xda, 0, 2, 0, 0, 0xff, 0xd9]);
}

/** A complete 1 x 1 red PNG. */
const TINY_PNG = new Uint8Array(
  Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGP4z8AAAAMBAQDJ/pLvAAAAAElFTkSuQmCC', 'base64')
);

async function run() {
  // Defect 1: phone photos carry a rotation tag that raw JPG embedding ignores
  assert.equal(readJpegOrientation(jpegHeader()), 1);
  assert.equal(readJpegOrientation(jpegHeader(6)), 6);
  assert.equal(readJpegOrientation(jpegHeader(8, true)), 8);
  assert.equal(readJpegOrientation(jpegHeader(99)), 1, 'An invalid tag counts as upright');
  assert.equal(readJpegOrientation(jpegHeader(6).subarray(0, 20)), 1, 'A cut-off tag must not throw');
  assert.equal(planImageEmbed(jpegHeader()), 'jpg');
  assert.equal(planImageEmbed(jpegHeader(1)), 'jpg');
  assert.equal(planImageEmbed(jpegHeader(6)), 'redraw');

  // Defect 2: a cut-off or corrupt PNG must be refused, and the bytes decide the type, not the name
  const png = TINY_PNG;
  assert.equal(isPngIntact(png), true);
  for (let cut = 8; cut < png.length; cut++) {
    assert.equal(isPngIntact(png.subarray(0, cut)), false, `PNG cut at ${cut} bytes`);
  }
  const corrupt = png.slice();
  corrupt[45] ^= 0xff;
  assert.equal(isPngIntact(corrupt), false);
  assert.equal(planImageEmbed(png), 'png');
  assert.equal(planImageEmbed(png.subarray(0, 50)), 'damaged');
  assert.equal(planImageEmbed(png), 'png', 'A PNG named .jpg is still a PNG');
  assert.equal(planImageEmbed(jpegHeader()), 'jpg', 'A JPG named .png is still a JPG');
  assert.equal(planImageEmbed(new Uint8Array([0x52, 0x49, 0x46, 0x46])), 'redraw');

  // Fixture with a custom field, exact seconds, comma keywords and XMP on the document and a page
  const metaDoc = await PDFDocument.create();
  const metaPage = metaDoc.addPage([300, 300]);
  metaDoc.setTitle('Report');
  metaDoc.setKeywords(['alpha, beta gamma, delta']);
  metaDoc.setCreationDate(new Date('2026-01-15T12:34:56Z'));
  const infoOf = (d: PDFDocument) =>
    (d as unknown as { getInfoDict: () => import('pdf-lib').PDFDict }).getInfoDict();
  infoOf(metaDoc).set(PDFName.of('Company'), PDFString.of('SECRET-COMPANY'));
  const addXmp = (text: string) =>
    metaDoc.context.register(metaDoc.context.stream(text, { Type: 'Metadata', Subtype: 'XML' }));
  metaDoc.catalog.set(PDFName.of('Metadata'), addXmp('SECRET-DOC-XMP'));
  metaPage.node.set(PDFName.of('Metadata'), addXmp('SECRET-PAGE-XMP'));
  const metaBytes = await metaDoc.save({ useObjectStreams: false });
  const load = (b: Uint8Array) => PDFDocument.load(b, { updateMetadata: false });
  const rawText = async (b: Uint8Array) =>
    Buffer.from(await (await load(b)).save({ useObjectStreams: false })).toString('latin1');
  const original = (await readPdfMetadata(metaBytes)).metadata;

  // Defect 3: strip removes custom fields and every XMP block, not only the visible fields
  const blank = Object.fromEntries(Object.keys(original).map((k) => [k, ''])) as unknown as typeof original;
  const stripped = await updatePdfMetadata(metaBytes, blank, { stripAll: true });
  assert.equal(infoOf(await load(stripped)).keys().length, 0);
  assert.ok(!(await rawText(stripped)).includes('SECRET'), 'Stripped data must not remain anywhere in the file');
  const retitled = await updatePdfMetadata(metaBytes, { ...blank, title: 'New' }, { stripAll: true });
  assert.equal((await readPdfMetadata(retitled)).metadata.title, 'New');

  // Defect 4: untouched values stay exact, dates are UTC, keywords keep their commas
  const untouched = await load(await updatePdfMetadata(metaBytes, original));
  assert.equal(untouched.getCreationDate()?.toISOString(), '2026-01-15T12:34:56.000Z');
  assert.equal(untouched.getKeywords(), 'alpha, beta gamma, delta');
  assert.ok(untouched.catalog.get(PDFName.of('Metadata')), 'Saving without edits keeps XMP');
  const edited = await load(
    await updatePdfMetadata(metaBytes, { ...original, keywords: 'invoice, tax 2026, final', creationDate: '2026-03-01T09:30' })
  );
  assert.equal(edited.getCreationDate()?.toISOString(), '2026-03-01T09:30:00.000Z');
  assert.equal(edited.getKeywords(), 'invoice, tax 2026, final');
  assert.equal(edited.catalog.get(PDFName.of('Metadata')), undefined, 'Outdated XMP must not contradict the edits');

  // Defect 5: stamps follow the visible page area and its rotation
  const stampDoc = await PDFDocument.create();
  const place = (rotation: number, crop?: [number, number, number, number]) => {
    const page = stampDoc.addPage([600, 800]);
    page.setRotation(degrees(rotation));
    if (crop) page.setCropBox(...crop);
    return getStampPlacement(page, 50, 10, 'bottom-right', 24);
  };
  assert.deepEqual(place(0), { x: 526, y: 24, angle: 0 });
  assert.deepEqual(place(90), { x: 576, y: 726, angle: 90 });
  assert.deepEqual(place(180), { x: 74, y: 776, angle: 180 });
  assert.deepEqual(place(270), { x: 24, y: 74, angle: 270 });
  assert.deepEqual(place(-90), { x: 24, y: 74, angle: 270 });
  assert.deepEqual(place(0, [60, 60, 480, 680]), { x: 466, y: 84, angle: 0 });
  assert.deepEqual(place(0, [-50, -50, 2000, 2000]), { x: 526, y: 24, angle: 0 }, 'A crop box cannot exceed the page');

  // Defect 6: same name and size but different contents are separate files
  const attachDoc = await PDFDocument.create();
  const attachPage = attachDoc.addPage();
  const annots = [];
  for (const body of ['AAAA', 'BBBB', 'AAAA']) {
    const file = attachDoc.context.register(attachDoc.context.stream(body, { Type: 'EmbeddedFile' }));
    annots.push(
      attachDoc.context.obj({
        Type: 'Annot',
        Subtype: 'FileAttachment',
        Rect: [0, 0, 20, 20],
        FS: { Type: 'Filespec', F: PDFString.of('dup.txt'), EF: { F: file } },
      })
    );
  }
  attachPage.node.set(PDFName.of('Annots'), attachDoc.context.obj(annots));
  const files = await extractPdfAttachments(await attachDoc.save());
  assert.deepEqual(
    files.map((f) => [f.name, new TextDecoder().decode(f.data)]),
    [
      ['dup.txt', 'AAAA'],
      ['dup (2).txt', 'BBBB'],
    ]
  );

  console.log('ALL QA DEFECT TESTS PASSED');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
