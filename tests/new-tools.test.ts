import assert from 'node:assert/strict';
import { inflateSync } from 'node:zlib';
import { PDFDocument, StandardFonts, degrees } from 'pdf-lib';
import { isPngIntact } from '../src/lib/image-bytes';
import { encodeIndexedPng, exactPalette } from '../src/lib/indexed-png';
import { agreementToDocx, agreementToPdf } from '../src/lib/nda-files';
import { NDA_TEMPLATE_PAGES, NDA_TEMPLATES_INDEX } from '../src/lib/nda-template-pages';
import { PERPETUAL, blankDetails, buildNdaText, lineStyles, type NdaKind } from '../src/lib/nda-templates';
import { addPageNumbers, checkPageNumberOptions, formatPageNumber, toRoman, type PageNumberOptions } from '../src/lib/page-numbers';
import type { PositionedText } from '../src/lib/pdf-export-formats';
import { detectDecimalStyle, pageToTableRows, parseAmount } from '../src/lib/pdf-tables';

interface TextRun {
  str: string;
  transform: number[];
}

/** The text of each page with its position, read back from the finished file. */
async function readText(bytes: Uint8Array): Promise<TextRun[][]> {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.js');
  const doc = await pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: true }).promise;
  const pages: TextRun[][] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const { items } = await (await doc.getPage(i)).getTextContent();
    pages.push((items as TextRun[]).filter((t) => t.str.trim()));
  }
  return pages;
}

async function pageNumbers() {
  assert.deepEqual([1, 4, 9, 14, 40, 90, 400, 1994, 3999].map(toRoman), ['i', 'iv', 'ix', 'xiv', 'xl', 'xc', 'cd', 'mcmxciv', 'mmmcmxcix']);
  assert.equal(formatPageNumber(3, 12, 'page-n-of-total'), 'Page 3 of 12');

  const doc = await PDFDocument.create();
  for (let i = 0; i < 5; i++) doc.addPage([600, 800]);
  doc.getPage(3).setRotation(degrees(90));
  const source = await doc.save();
  const base: PageNumberOptions = { position: 'bottom-center', format: 'n', startNumber: 1, firstPage: 1, fontSize: 11, margin: 30 };

  const plain = await readText(await addPageNumbers(source, base));
  assert.deepEqual(plain.map((p) => p.map((t) => t.str).join('')), ['1', '2', '3', '4', '5']);
  assert.ok(Math.abs(plain[0][0].transform[4] - 297) < 2 && plain[0][0].transform[5] === 30, 'centred at the bottom');

  const skipped = await readText(await addPageNumbers(source, { ...base, firstPage: 2, startNumber: 41, format: 'n-of-total', position: 'top-left' }));
  assert.deepEqual(skipped.map((p) => p.map((t) => t.str).join('')), ['', '41 of 44', '42 of 44', '43 of 44', '44 of 44']);
  assert.equal(skipped[1][0].transform[4], 30);
  assert.ok(skipped[1][0].transform[5] > 750, 'top of the page');
  // Page 4 is shown turned by 90 degrees, so its text runs up the unrotated page.
  assert.ok(Math.abs(skipped[3][0].transform[0]) < 0.01 && skipped[3][0].transform[1] > 0, 'follows the page rotation');

  assert.match(checkPageNumberOptions({ ...base, firstPage: 6 }, 5) ?? '', /pages 1 to 5/);
  assert.match(checkPageNumberOptions({ ...base, startNumber: NaN }, 5) ?? '', /whole number/);
  assert.match(checkPageNumberOptions({ ...base, startNumber: 0, format: 'roman' }, 5) ?? '', /from 1/);
  assert.match(checkPageNumberOptions({ ...base, startNumber: 3998, format: 'roman' }, 5) ?? '', /3999/);
  assert.equal(checkPageNumberOptions({ ...base, startNumber: 0 }, 5), null);
}

/** One text run, 5 points per character. `right` places its right edge. */
function run(str: string, y: number, at: { left?: number; right?: number }): PositionedText {
  const width = str.length * 5;
  return { str, x: at.left ?? (at.right ?? 0) - width, y, width, height: 10 };
}

function tables() {
  const row = (y: number, [date, text, debit, credit, balance]: string[]) =>
    [
      date && run(date, y, { left: 40 }),
      text && run(text, y, { left: 110 }),
      debit && run(debit, y, { right: 360 }),
      credit && run(credit, y, { right: 440 }),
      balance && run(balance, y, { right: 540 }),
    ].filter((r): r is PositionedText => Boolean(r));

  const rows = [
    ['Date', 'Description', 'Debit', 'Credit', 'Balance'],
    ['01 Dec', 'Opening balance', '', '', '1,000.00'],
    ['02 Dec', 'Salary', '', '2,500.00', '3,500.00'],
    ['03 Dec', 'Card payment to the', '45.20', '', '3,454.80'],
    ['', 'corner shop', '', '', ''],
    ['04 Dec', 'Rent', '900.00', '', '2,554.80'],
  ];
  const items = [run('Statement of account', 700, { left: 40 }), ...rows.flatMap((r, i) => row(660 - i * 16, r))];
  const got = pageToTableRows(items);
  assert.deepEqual(got[0], ['Statement of account']);
  const pad = (r: string[]) => Array.from({ length: 5 }, (_, i) => r[i] ?? '');
  assert.deepEqual(got.slice(1).map(pad), rows, 'empty cells must not shift the values after them');
  assert.deepEqual(pageToTableRows([]), []);

  // A heading that spans two columns must not join them.
  const merged = pageToTableRows([
    run('Sales in both of the regions', 100, { left: 120 }), run('Total', 100, { left: 320 }),
    run('Item', 84, { left: 20 }), run('North', 84, { left: 120 }), run('South', 84, { left: 220 }), run('All', 84, { left: 320 }),
    run('Tea', 68, { left: 20 }), run('5', 68, { left: 120 }), run('7', 68, { left: 220 }), run('12', 68, { left: 320 }),
  ]);
  assert.deepEqual(merged[2], ['Tea', '5', '7', '12']);
  assert.deepEqual(merged[0], ['', 'Sales in both of the regions', '', 'Total']);
}

function amounts() {
  const dot = (s: string) => parseAmount(s, 'dot')?.value ?? null;
  const comma = (s: string) => parseAmount(s, 'comma')?.value ?? null;
  assert.equal(dot('1,250.00'), 1250);
  assert.equal(dot('$1,250.50'), 1250.5);
  assert.equal(dot('(45.20)'), -45.2);
  assert.equal(dot('45.20-'), -45.2);
  assert.equal(dot('-£3'), -3);
  assert.equal(comma('1.250,00 €'), 1250);
  assert.equal(comma('1.250'), 1250);
  assert.equal(comma('12,5'), 12.5);
  for (const text of ['00123', '1234567890123456', '12.05.2024', '01/02/2024', '555-1234', '1,25,00', 'Total', '', '+1 202 555', '10%']) {
    assert.equal(dot(text), null, `"${text}" must stay text`);
  }
  assert.equal(parseAmount('$1,250.50', 'dot')?.format, '"$"#,##0.00');
  assert.equal(detectDecimalStyle([['1.250,00', '45,20'], ['3,10']]), 'comma');
  assert.equal(detectDecimalStyle([['1,250.00', '45.20'], ['3.10 USD']]), 'dot');
}

/** Reads the pixels of a palette PNG back, without our own code. */
async function decode(blob: Blob, width: number, height: number): Promise<number[][]> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  assert.ok(isPngIntact(bytes), 'every chunk has a valid checksum');
  const buf = Buffer.from(bytes);
  const chunks: Record<string, Buffer> = {};
  for (let pos = 8; pos < buf.length; ) {
    const len = buf.readUInt32BE(pos);
    chunks[buf.toString('latin1', pos + 4, pos + 8)] = buf.subarray(pos + 8, pos + 8 + len);
    pos += len + 12;
  }
  const depth = chunks.IHDR[8];
  const raw = inflateSync(chunks.IDAT);
  const stride = Math.ceil((width * depth) / 8) + 1;
  const out: number[][] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const byte = raw[y * stride + 1 + Math.floor((x * depth) / 8)];
      const at = (byte >> (8 - depth - ((x * depth) % 8))) & ((1 << depth) - 1);
      out.push([...chunks.PLTE.subarray(at * 3, at * 3 + 3), chunks.tRNS?.[at] ?? 255]);
    }
  }
  return out;
}

async function png() {
  // 1, 2, 4 and 8 bits per pixel, with widths that do not fill the last byte.
  for (const colors of [2, 3, 13, 200]) {
    const [w, h] = [17, 13];
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) rgba.set([(i % colors) + 20, 90, 255 - (i % colors), i % colors === 0 ? 0 : 255], i * 4);
    const exact = exactPalette(rgba);
    assert.ok(exact && exact.palette.length === colors);
    const pixels = await decode(await encodeIndexedPng(exact.index, exact.palette, w, h), w, h);
    assert.deepEqual(pixels.flat(), Array.from(rgba), `${colors} colours come back unchanged`);
  }
  const many = new Uint8ClampedArray(300 * 4).map((_, i) => (i % 4 === 0 ? (i / 4) % 256 : i % 4 === 1 ? Math.floor(i / 1024) : 255));
  assert.equal(exactPalette(many), null, 'more than 256 colours');
}

async function nda() {
  for (const kind of ['mutual', 'unilateral', 'employee'] as NdaKind[]) {
    for (const extras of [false, true]) {
      const text = buildNdaText(kind, { ...blankDetails(kind), nonSolicitation: extras, injunctiveRelief: extras });
      assert.ok(!/undefined|null|NaN/.test(text));
      const numbers = lineStyles(text).filter((l) => l.style === 'heading').map((l) => parseInt(l.text, 10));
      assert.deepEqual(numbers, numbers.map((_, i) => i + 1), `${kind}: clauses are numbered without gaps`);
      assert.equal(text.includes('NON-SOLICITATION'), extras);
    }
    assert.match(buildNdaText(kind, { ...blankDetails(kind), duration: PERPETUAL }), /no end date/);
    assert.match(buildNdaText(kind, { ...blankDetails(kind), duration: '2 Years' }), /for 2 years/);

    const text = buildNdaText(kind, blankDetails(kind));
    const pages = await readText(await agreementToPdf(text, 'a4'));
    const squash = (s: string) => s.replace(/\s+/g, '');
    const drawn = squash(pages.flat().map((t) => t.str).join(' ').replace(/Page \d+ of \d+/g, ''));
    assert.equal(drawn, squash(text), `${kind}: the PDF has the whole text`);
    assert.ok(pages.flat().every((t) => t.transform[4] >= 0 && t.transform[5] > 20), 'nothing falls off the page');
    assert.ok((await agreementToDocx(text, 'letter')).size > 5000);
  }
  const employee = buildNdaText('employee', blankDetails('employee'));
  assert.match(employee, /1833\(b\)/);
  assert.ok(!/non-compet/i.test(employee), 'the page says there is no non-compete clause');
}

function seo() {
  const pages = [...NDA_TEMPLATE_PAGES, NDA_TEMPLATES_INDEX];
  for (const p of pages) {
    assert.ok(p.metaTitle.length <= 60, `${p.metaTitle} is ${p.metaTitle.length} characters`);
    assert.ok(p.metaDescription.length >= 120 && p.metaDescription.length <= 160, `${p.metaTitle}: description is ${p.metaDescription.length}`);
    assert.ok(p.faqs.length >= 5);
  }
}

async function main() {
  await pageNumbers();
  tables();
  amounts();
  await png();
  await nda();
  seo();
  console.log('new-tools.test.ts: all checks passed');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
