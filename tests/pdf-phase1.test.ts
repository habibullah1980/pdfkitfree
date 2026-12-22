import assert from 'node:assert/strict';
import JSZip from 'jszip';
import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';
import {
  readPdfMetadata,
  updatePdfMetadata,
  inspectPdfDocument,
  toGrayscaleRgba,
  resizePdfPages,
  computeNonWhiteRatio,
  removePagesByIndices,
  formatBatesStamp,
  applyBatesNumbering,
  computeBookletPairs,
  createBookletPdf,
  extractPdfAttachments,
  sanitizeAttachmentFilename,
  validatePdfFileSelection,
  MAX_CLIENT_PDF_BYTES,
} from '../src/lib/pdf-phase1';

async function run() {
  // 1. Mixed dimensions + rotated page + metadata fixture
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p1 = doc.addPage([612, 792]);
  p1.drawText('Page 1 Portrait', { x: 72, y: 700, size: 18, font, color: rgb(0.2, 0.4, 0.8) });
  const p2 = doc.addPage([595, 842]);
  p2.setRotation(degrees(90));
  p2.drawText('Page 2 Rotated 90', { x: 72, y: 700, size: 16, font });
  const p3 = doc.addPage([612, 1008]); // Legal blank page (no Contents stream)
  assert.ok(p3);
  doc.setTitle('Original Title');
  doc.setAuthor('Alice');
  doc.setCreationDate(new Date('2026-01-15T08:00:00Z'));
  doc.setModificationDate(new Date('2026-02-15T08:00:00Z'));
  const baseBytes = await doc.save();

  // 2. Metadata Editor: read, update, and full strip (including dates)
  const read1 = await readPdfMetadata(baseBytes);
  assert.equal(read1.pageCount, 3);
  assert.equal(read1.metadata.title, 'Original Title');
  assert.ok(read1.metadata.creationDate.startsWith('2026-01-15'));

  const updatedBytes = await updatePdfMetadata(baseBytes, {
    title: 'Updated Contract',
    author: 'Bob',
    subject: 'NDA Review',
    keywords: 'nda, legal, 2026',
    creator: 'PDFKitFree',
    producer: 'pdf-lib',
    creationDate: '2026-12-01T10:00',
    modificationDate: '2026-12-22T12:00',
  });
  const read2 = await readPdfMetadata(updatedBytes);
  assert.equal(read2.metadata.title, 'Updated Contract');
  assert.equal(read2.metadata.author, 'Bob');

  const strippedBytes = await updatePdfMetadata(updatedBytes, {
    title: '',
    author: '',
    subject: '',
    keywords: '',
    creator: '',
    producer: '',
    creationDate: '',
    modificationDate: '',
  });
  const readStripped = await readPdfMetadata(strippedBytes);
  assert.equal(readStripped.metadata.title, '');
  assert.equal(readStripped.metadata.author, '');
  assert.equal(readStripped.metadata.creationDate, '');
  assert.equal(readStripped.metadata.modificationDate, '');

  // 3. PDF Inspector (rotated + mixed dimensions + fonts)
  const report = await inspectPdfDocument(updatedBytes);
  assert.equal(report.pageCount, 3);
  assert.equal(report.pages[0].widthPt, 612);
  assert.equal(report.pages[1].rotationDeg, 90);
  assert.equal(report.pages[2].heightPt, 1008);
  assert.ok(report.fonts.some((f) => f.includes('Helvetica')));

  // 4. Grayscale pixel helper
  const rgba = new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 128]);
  toGrayscaleRgba(rgba);
  assert.equal(rgba[0], rgba[1]);
  assert.equal(rgba[1], rgba[2]);
  assert.equal(rgba[3], 255);
  assert.equal(rgba[7], 128);

  // 5. Resize PDF Pages (handles mixed dimensions, rotated pages, and blank pages)
  const resizedBytes = await resizePdfPages(baseBytes, 595.28, 841.89, 'fit');
  const resizedDoc = await PDFDocument.load(resizedBytes);
  assert.equal(resizedDoc.getPageCount(), 3);
  assert.ok(Math.abs(resizedDoc.getPage(0).getWidth() - 595.28) < 0.5);
  // Page 2 keeps its 90 degree rotation, so its height on screen is the stored width
  assert.equal(resizedDoc.getPage(1).getRotation().angle, 90);
  assert.ok(Math.abs(resizedDoc.getPage(1).getWidth() - 841.89) < 0.5);

  // 6. Blank page detection helper + removal
  assert.equal(computeNonWhiteRatio(new Uint8ClampedArray([255, 255, 255, 255])), 0);
  assert.equal(computeNonWhiteRatio(new Uint8ClampedArray([255, 255, 255, 255, 0, 0, 0, 255])), 0.5);
  const cleanedBytes = await removePagesByIndices(baseBytes, [2]);
  assert.equal((await PDFDocument.load(cleanedBytes)).getPageCount(), 2);
  await assert.rejects(() => removePagesByIndices(baseBytes, [0, 1, 2]), /Cannot remove all pages/);

  // 7. Bates Numbering
  assert.equal(
    formatBatesStamp(0, { prefix: 'EX-', suffix: '-A', startNumber: 42, digits: 5, fontSize: 10, position: 'bottom-right' }),
    'EX-00042-A'
  );
  const batesBytes = await applyBatesNumbering(baseBytes, {
    prefix: 'CASE-',
    suffix: '',
    startNumber: 1,
    digits: 4,
    fontSize: 10,
    position: 'bottom-right',
  });
  assert.equal((await PDFDocument.load(batesBytes)).getPageCount(), 3);

  // 8. Booklet Maker (1-page, 3-page rotated+blank, 4-page)
  const singleDoc = await PDFDocument.create();
  singleDoc.addPage([612, 792]).drawText('Single page');
  const singleBooklet = await createBookletPdf(await singleDoc.save(), 792, 612);
  assert.equal((await PDFDocument.load(singleBooklet)).getPageCount(), 2); // 1 -> padded to 4 -> 2 sheet sides

  const threeBooklet = await createBookletPdf(baseBytes, 841.89, 595.28);
  assert.equal((await PDFDocument.load(threeBooklet)).getPageCount(), 2);

  assert.deepEqual(computeBookletPairs(4), [
    [3, 0],
    [1, 2],
  ]);

  // 9. Attachment Extractor + filename sanitization + ZIP integrity
  assert.equal(sanitizeAttachmentFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeAttachmentFilename('C:\\Windows\\System32\\evil.txt'), 'evil.txt');

  const attachDoc = await PDFDocument.load(baseBytes);
  await attachDoc.attach(new TextEncoder().encode('hello attachment payload'), 'notes.txt', {
    mimeType: 'text/plain',
    description: 'Sample note',
  });
  await attachDoc.attach(new TextEncoder().encode('second payload'), '../../nested/report.csv', {
    mimeType: 'text/csv',
  });
  const extracted = await extractPdfAttachments(await attachDoc.save());
  assert.equal(extracted.length, 2);
  assert.equal(extracted[0].name, 'notes.txt');
  assert.equal(extracted[1].name, 'report.csv');

  const zip = new JSZip();
  extracted.forEach((a) => zip.file(a.name, a.data));
  const zipBuf = await zip.generateAsync({ type: 'uint8array' });
  const reloadedZip = await JSZip.loadAsync(zipBuf);
  assert.equal(await reloadedZip.file('notes.txt')?.async('string'), 'hello attachment payload');
  assert.equal(await reloadedZip.file('report.csv')?.async('string'), 'second payload');

  // 10. Malformed PDF rejection
  const garbage = new TextEncoder().encode('NOT A PDF FILE');
  await assert.rejects(() => readPdfMetadata(garbage));
  await assert.rejects(() => inspectPdfDocument(garbage));
  await assert.rejects(() => resizePdfPages(garbage, 595, 842));
  await assert.rejects(() => applyBatesNumbering(garbage, { prefix: '', suffix: '', startNumber: 1, digits: 4, fontSize: 10, position: 'bottom-right' }));
  await assert.rejects(() => createBookletPdf(garbage));
  await assert.rejects(() => extractPdfAttachments(garbage));

  // 11. Larger 50-page PDF stress test
  const largeDoc = await PDFDocument.create();
  const largeFont = await largeDoc.embedFont(StandardFonts.Helvetica);
  for (let i = 0; i < 50; i++) {
    largeDoc.addPage([612, 792]).drawText(`Page ${i + 1}`, { x: 50, y: 740, size: 12, font: largeFont });
  }
  const largeBytes = await largeDoc.save();
  const largeReport = await inspectPdfDocument(largeBytes);
  assert.equal(largeReport.pageCount, 50);
  const largeBates = await applyBatesNumbering(largeBytes, { prefix: 'DOC-', suffix: '', startNumber: 1, digits: 5, fontSize: 9, position: 'bottom-right' });
  assert.equal((await PDFDocument.load(largeBates)).getPageCount(), 50);
  const largeBooklet = await createBookletPdf(largeBytes, 792, 612);
  assert.equal((await PDFDocument.load(largeBooklet)).getPageCount(), 26); // 50 -> padded to 52 -> 26 sheet sides

  // 12. File-size & upload validation guards
  assert.match(validatePdfFileSelection({ name: 'bad.txt', type: 'text/plain', size: 100 }) ?? '', /valid PDF/);
  assert.match(validatePdfFileSelection({ name: 'empty.pdf', type: 'application/pdf', size: 0 }) ?? '', /empty/);
  assert.match(
    validatePdfFileSelection({ name: 'huge.pdf', type: 'application/pdf', size: MAX_CLIENT_PDF_BYTES + 1 }) ?? '',
    /exceeds/
  );
  assert.equal(validatePdfFileSelection({ name: 'ok.pdf', type: 'application/pdf', size: 1024 * 1024 }), null);

  console.log('ALL PHASE 1 SELF-AUDIT TESTS PASSED (12 suites)');
}

run();
