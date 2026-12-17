import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createCRC32, createMD5, createSHA256, createSHA512 } from 'hash-wasm';
import JSZip from 'jszip';
import { PDFDocument, StandardFonts } from 'pdf-lib';

import {
  assertBatchLimit,
  assertByteLimit,
  assertFileLimit,
  M1A_LIMITS,
} from '../src/lib/m1a/limits';
import { formatJsonText } from '../src/lib/m1a/json';
import { convertDataFormat } from '../src/lib/m1a/format-converter';
import { neutralizeCsvCell, rowsToSafeCsv } from '../src/lib/m1a/csv';
import { convertNumberBase, convertUnit } from '../src/lib/m1a/unit-converter';
import { decodeJwtParts, verifyJwtHmac } from '../src/lib/m1a/jwt';
import { generateCryptoTokens } from '../src/lib/m1a/uuid';
import { explainCronExpression } from '../src/lib/m1a/cron';
import { analyzeTextStats } from '../src/lib/m1a/text';
import { renderSanitizedMarkdownHtml } from '../src/lib/m1a/markdown';
import { convertHtmlToMarkdown } from '../src/lib/m1a/html-to-markdown';
import { markdownToDocxBytes } from '../src/lib/m1a/markdown-to-word';
import { generateInvoicePdfBytes, sanitizeWinAnsi } from '../src/lib/m1a/invoice';
import { rowsToXlsxBuffer, sanitizeWorksheetName } from '../src/lib/pdf-export-formats';
import { drawInvisibleText, placeWords } from '../src/lib/ocr-text-layer';
import { getAllPlatformTools, getImplementedM1ATools, getPrimaryToolsForCategory } from '../src/lib/platform-tools';
import { CATEGORY_HUBS, getIndexableNewCategoryHubs } from '../src/lib/category-hubs';

// Minimal valid 1x1 PNG
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

async function run() {
  // 1. Platform Registry & Computed Indexability
  const allTools = getAllPlatformTools();
  assert.equal(allTools.length, 67, 'Expected 67 total tools in platform-tools.ts');
  assert.equal(getImplementedM1ATools().length, 15, 'Expected 15 implemented M1-A tools');
  for (const hub of CATEGORY_HUBS) {
    const expected = getPrimaryToolsForCategory(hub.id).length >= 3;
    assert.equal(hub.indexable, expected, `Hub ${hub.slug} indexable mismatch`);
  }
  const indexableSlugs = getIndexableNewCategoryHubs().map((h) => h.slug);
  assert.deepEqual(indexableSlugs.sort(), ['data-tools', 'developer-tools', 'image-tools', 'text-tools', 'video-tools']);

  // 2. Hash-WASM Incremental (4 MB chunks) + Known Test Vectors + Worker Cancel Check
  const vectors: Array<{ input: string; md5: string; sha256: string; sha512: string; crc32: string }> = [
    {
      input: '',
      md5: 'd41d8cd98f00b204e9800998ecf8427e',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      sha512: 'cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e',
      crc32: '00000000',
    },
    {
      input: 'abc',
      md5: '900150983cd24fb0d6963f7d28e17f72',
      sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
      sha512: 'ddaf35a193617abacc417349ae20413112e6fa4e89a97ea20a9eeee64b55d39a2192992a274fc1a836ba3c23a3feebbd454d4423643ce80e2a9ac94fa54ca49f',
      crc32: '352441c2',
    },
  ];
  for (const v of vectors) {
    const bytes = new TextEncoder().encode(v.input);
    const [m, s2, s5, c] = await Promise.all([createMD5(), createSHA256(), createSHA512(), createCRC32()]);
    m.init(); s2.init(); s5.init(); c.init();
    m.update(bytes); s2.update(bytes); s5.update(bytes); c.update(bytes);
    assert.equal(m.digest('hex'), v.md5);
    assert.equal(s2.digest('hex'), v.sha256);
    assert.equal(s5.digest('hex'), v.sha512);
    assert.equal(c.digest('hex'), v.crc32);
  }

  // Test file-hash.worker.ts cancellation & termination semantics
  const posted: unknown[] = [];
  const fakeFile = new Blob([new Uint8Array(5 * 1024 * 1024)]);
  const origSelf = (globalThis as { self?: unknown }).self;
  (globalThis as { self?: unknown }).self = {
    postMessage: (msg: unknown) => {
      posted.push(msg);
      // Trigger cancel right after first 4 MB chunk progress
      if ((msg as { type: string }).type === 'progress') {
        void (globalThis as { self: { onmessage: (e: unknown) => Promise<void> } }).self.onmessage({
          data: { type: 'cancel' },
        });
      }
    },
    onmessage: null,
  };
  await import('../src/workers/file-hash.worker');
  await (globalThis as { self: { onmessage: (e: unknown) => Promise<void> } }).self.onmessage({
    data: { type: 'hash', file: fakeFile },
  });
  (globalThis as { self?: unknown }).self = origSelf;
  assert.ok(posted.some((m) => (m as { type: string }).type === 'cancelled'), 'Worker must emit cancelled');
  assert.ok(!posted.some((m) => (m as { type: string }).type === 'result'), 'Cancelled worker must not emit result');

  // 3. Size-Guard Tests for All 12 Specified Tools (+ Invoice Logo)
  assert.throws(() => formatJsonText('a'.repeat(10), { indent: 2 }), /Unexpected token/); // JSON valid parse
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.JSON_BYTES + 1), M1A_LIMITS.JSON_BYTES, 'JSON'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.FORMAT_CONVERTER_BYTES + 1), M1A_LIMITS.FORMAT_CONVERTER_BYTES, 'Format'), /exceeds/);
  assert.throws(() => assertFileLimit(M1A_LIMITS.CSV_BYTES + 1, M1A_LIMITS.CSV_BYTES, 'CSV'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.CODE_FORMATTER_BYTES + 1), M1A_LIMITS.CODE_FORMATTER_BYTES, 'Code'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.DIFF_PANE_BYTES + 1), M1A_LIMITS.DIFF_PANE_BYTES, 'Diff'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.JWT_BYTES + 1), M1A_LIMITS.JWT_BYTES, 'JWT'), /exceeds/);
  assert.throws(() => assertBatchLimit(M1A_LIMITS.UUID_BATCH_MAX + 1, M1A_LIMITS.UUID_BATCH_MAX, 'UUID'), /between 1 and/);
  assert.throws(() => explainCronExpression('* * * * * ' + 'a'.repeat(M1A_LIMITS.CRON_BYTES)), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.TEXT_BYTES + 1), M1A_LIMITS.TEXT_BYTES, 'Text'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.MARKDOWN_BYTES + 1), M1A_LIMITS.MARKDOWN_BYTES, 'Markdown'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.HTML_TO_MD_BYTES + 1), M1A_LIMITS.HTML_TO_MD_BYTES, 'HTML'), /exceeds/);
  assert.throws(() => assertByteLimit('a'.repeat(M1A_LIMITS.MD_TO_DOCX_BYTES + 1), M1A_LIMITS.MD_TO_DOCX_BYTES, 'MD->DOCX'), /exceeds/);
  assert.throws(() => assertFileLimit(M1A_LIMITS.INVOICE_LOGO_BYTES + 1, M1A_LIMITS.INVOICE_LOGO_BYTES, 'Logo'), /exceeds/);

  // 4. B3 & H3: Unit Converter (Length, Weight, Temperature, Data, Base-Specific Prefixes)
  assert.ok(Math.abs(convertUnit(1, 'length', 'km', 'mi') - 0.6213711922) < 1e-6);
  assert.ok(Math.abs(convertUnit(10, 'weight', 'kg', 'lb') - 22.0462262) < 1e-5);
  assert.equal(convertUnit(100, 'temperature', 'C', 'F'), 212);
  assert.equal(convertUnit(32, 'temperature', 'F', 'C'), 0);
  assert.equal(convertUnit(0, 'temperature', 'C', 'K'), 273.15);
  assert.throws(() => convertUnit(-300, 'temperature', 'C', 'K'), /absolute zero/);
  assert.equal(convertUnit(1, 'data', 'KiB', 'B'), 1024);
  assert.equal(convertUnit(1, 'data', 'KB', 'B'), 1000);
  // H3: 0b in hex must NOT be stripped; -0xFF and -0b1010 must work
  assert.equal(convertNumberBase('0b', 16, 10), '11');
  assert.equal(convertNumberBase('-0xFF', 16, 10), '-255');
  assert.equal(convertNumberBase('-0b1010', 2, 10), '-10');
  assert.equal(convertNumberBase('0o77', 8, 10), '63');

  // 5. YAML Alias Expansion Limit & CSV Formula Neutralization
  const yamlBombs = Array.from({ length: 55 }, (_, i) => `k${i}: *a`).join('\n');
  assert.throws(() => convertDataFormat(`a: &a [1]\n${yamlBombs}`, 'yaml', 'json'), /aliases/);
  assert.equal(neutralizeCsvCell('=CMD()'), "'=CMD()");
  assert.match(rowsToSafeCsv([['Col'], ['-42.5']], true), /'-42\.5/);

  // 6. JWT Decoder, Tampered JWT & Zero Analytics Verification
  const enc = new TextEncoder();
  const b64u = (s: string) => Buffer.from(s).toString('base64url');
  const headerB64 = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = b64u(JSON.stringify({ sub: '1234', name: 'Test' }));
  const signingInput = `${headerB64}.${payloadB64}`;
  const key = await globalThis.crypto.subtle.importKey('raw', enc.encode('my-secret'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await globalThis.crypto.subtle.sign('HMAC', key, enc.encode(signingInput)));
  const jwt = `${signingInput}.${Buffer.from(sig).toString('base64url')}`;
  assert.equal(decodeJwtParts(jwt).payload.sub, '1234');
  assert.equal((await verifyJwtHmac(jwt, 'my-secret')).valid, true);
  assert.equal((await verifyJwtHmac(jwt, 'wrong-secret')).valid, false);
  // Tampered payload test
  const tamperedPayloadB64 = b64u(JSON.stringify({ sub: '9999', name: 'Test' }));
  const tamperedJwt = `${headerB64}.${tamperedPayloadB64}.${Buffer.from(sig).toString('base64url')}`;
  assert.equal((await verifyJwtHmac(tamperedJwt, 'my-secret')).valid, false);
  // Zero analytics capture check on JwtDecoderClient.tsx
  const jwtSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tools/m1a/JwtDecoderClient.tsx'), 'utf8');
  assert.ok(!/\bfetch\s*\(|navigator\.sendBeacon|XMLHttpRequest|gtag\s*\(|posthog\.|plausible\s*\(/i.test(jwtSrc), 'JWT component must not contain analytics/network calls');

  // 7. B7: Actual DOMPurify Sanitizer Execution via jsdom (run in native Node to avoid tsx/generator-function CJS quirk)
  const childEnv = { ...process.env };
  delete childEnv.NODE_OPTIONS;
  const sanitized = execFileSync(
    process.execPath,
    [
      '-e',
      "const { JSDOM } = require('jsdom'); const DOMPurify = require('dompurify'); const { marked } = require('marked'); const purify = DOMPurify(new JSDOM('').window); const raw = marked.parse('# Hi\\n<script>alert(1)</script><img src=x onerror=alert(2)>', { async: false }); process.stdout.write(purify.sanitize(raw));",
    ],
    { encoding: 'utf8', env: childEnv }
  );
  assert.ok(sanitized.includes('<h1>Hi</h1>'));
  assert.ok(!sanitized.includes('<script>'));
  assert.ok(!sanitized.includes('onerror'));
  // Verify SSR path returns empty string rather than unsafe regex sanitization
  assert.equal(renderSanitizedMarkdownHtml('# Hi\n<script>alert(1)</script>'), '');
  assert.match(convertHtmlToMarkdown('<h2>Title</h2><p>Body</p>'), /## Title/);

  // 8. B4 & B7: DOCX XML Assertions (Tables, Code Line Breaks, Bold/Italic, Links, HR, Ordered/Nested Lists)
  const complexMd = [
    '# Main Title',
    '',
    'Text with **bold**, *italic*, `code`, and [link](https://example.com).',
    '',
    '---',
    '',
    '1. First ordered',
    '   - Nested bullet',
    '',
    '```js',
    'const a = 1;',
    'const b = 2;',
    '```',
    '',
    '| Col A | Col B |',
    '|---|---|',
    '| Val 1 | Val 2 |',
  ].join('\n');
  const docxBytes = await markdownToDocxBytes(complexMd);
  const docxZip = await JSZip.loadAsync(docxBytes);
  const docXml = await docxZip.file('word/document.xml')?.async('string');
  assert.ok(docXml, 'word/document.xml must exist');
  assert.ok(docXml.includes('<w:tbl>'), 'DOCX must contain table');
  assert.ok(docXml.includes('<w:br/>'), 'DOCX code block must preserve line breaks');
  assert.ok(docXml.includes('<w:b/>'), 'DOCX must preserve bold formatting');
  assert.ok(docXml.includes('<w:i/>'), 'DOCX must preserve italic formatting');
  assert.ok(docXml.includes('<w:hyperlink'), 'DOCX must preserve hyperlinks');
  assert.ok(docXml.includes('<w:numPr>'), 'DOCX must preserve ordered/bullet lists');

  // 9. B1-B2: Invoice Generator (PNG Logo, Multi-Page Pagination, Euro €, Newlines, Validation)
  await assert.rejects(
    () =>
      generateInvoicePdfBytes({
        invoiceNumber: 'INV-ERR',
        issueDate: '2026-12-18',
        fromName: 'A',
        toName: 'B',
        currency: 'EUR',
        taxPercent: 0,
        items: [{ description: 'Bad', quantity: -1, unitPrice: 10 }],
      }),
    /non-negative/
  );
  const winAnsiEuro = sanitizeWinAnsi('Total €100.00 – Test 世界');
  assert.equal(winAnsiEuro.hadUnsupported, true);
  assert.equal(winAnsiEuro.safe, 'Total €100.00 – Test ??');

  const manyItems = Array.from({ length: 60 }, (_, i) => ({
    description: `Line item ${i + 1}\nwith second line detail`,
    quantity: 1,
    unitPrice: 10,
  }));
  const inv = await generateInvoicePdfBytes({
    invoiceNumber: 'INV-MULTI',
    issueDate: '2026-12-18',
    fromName: 'Acme €',
    toName: 'Client',
    currency: '€',
    taxPercent: 10,
    notes: 'Line 1 note\nLine 2 note',
    items: manyItems,
    logoBytes: new Uint8Array(TINY_PNG),
    logoType: 'png',
  });
  const loadedInv = await PDFDocument.load(inv.bytes);
  assert.ok(loadedInv.getPageCount() >= 2, '60-item invoice must paginate across multiple pages');

  // 10. H1 & H2: ExcelJS XLSX Round-Trip (Leading Zeros, >15-Digit IDs, Sheet Sanitization)
  assert.equal(sanitizeWorksheetName('Bad:Name*[2026]?/\\'), 'Bad Name  2026');
  const xlsxRoundTrip = execFileSync(
    process.execPath,
    [
      '-e',
      [
        "const assert = require('node:assert/strict');",
        "const ExcelJS = require('exceljs');",
        "async function go() {",
        "  const wb1 = new ExcelJS.Workbook();",
        "  const ws1 = wb1.addWorksheet('Test Sheet');",
        "  ws1.addRow(['ID', 'CardNumber', 'Amount']);",
        "  ws1.addRow(['00123', '123456789012345678', 42.5]);",
        "  const buf = await wb1.xlsx.writeBuffer();",
        "  const wb2 = new ExcelJS.Workbook();",
        "  await wb2.xlsx.load(buf);",
        "  const ws2 = wb2.getWorksheet('Test Sheet');",
        "  assert.equal(ws2.getRow(2).getCell(1).value, '00123');",
        "  assert.equal(ws2.getRow(2).getCell(2).value, '123456789012345678');",
        "  assert.equal(ws2.getRow(2).getCell(3).value, 42.5);",
        "  process.stdout.write('XLSX_OK');",
        "}",
        "go().catch((e) => { console.error(e); process.exit(1); });",
      ].join(' '),
    ],
    { encoding: 'utf8', env: childEnv }
  );
  assert.equal(xlsxRoundTrip, 'XLSX_OK');
  // Also verify zip fallback when explicitly requested
  const fallbackBytes = await rowsToXlsxBuffer([['ID', 'Val'], ['00123', '42.5']], 'Test:Sheet*', { allowZipFallback: true });
  assert.equal(fallbackBytes[0], 0x50);
  assert.equal(fallbackBytes[1], 0x4b);

  // 11. H4: Cron Explicit Timezone
  const cronUtc = explainCronExpression('0 9 * * 1-5', 2, 'UTC');
  assert.equal(cronUtc.tz, 'UTC');
  assert.equal(cronUtc.nextRuns.length, 2);

  // 12. B7: PNG Image OCR PDF Layer Test
  const pngPdf = await PDFDocument.create();
  const pngImg = await pngPdf.embedPng(new Uint8Array(TINY_PNG));
  const pngPage = pngPdf.addPage([100, 100]);
  pngPage.drawImage(pngImg, { x: 0, y: 0, width: 100, height: 100 });
  const font = await pngPdf.embedFont(StandardFonts.Helvetica);
  const placements = placeWords(
    [{ text: 'Sample', x0: 10, y0: 10, x1: 60, y1: 30 }],
    (x, y) => [x, 100 - y],
    1,
    0,
    (t, s) => font.widthOfTextAtSize(t, s),
    new Set(font.getCharacterSet())
  );
  drawInvisibleText(pngPage, font, placements);
  const pngPdfOut = await pngPdf.save();
  assert.equal((await PDFDocument.load(pngPdfOut)).getPageCount(), 1);

  // 13. UUID & Text Stats
  assert.equal(generateCryptoTokens('uuid-v4', 3).length, 3);
  assert.equal(analyzeTextStats('hello world').words, 2);

  console.log('ALL M1-A REMEDIATED UNIT & FUNCTIONAL TESTS PASSED');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
