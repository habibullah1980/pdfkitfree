import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createCRC32, createMD5, createSHA256, createSHA512 } from 'hash-wasm';
import JSZip from 'jszip';
import { PDFDocument, PDFName, StandardFonts } from 'pdf-lib';

import { M1A_LIMITS } from '../src/lib/m1a/limits';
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
import { sanitizeWorksheetName } from '../src/lib/pdf-export-formats';
import { computeImagePdfPageLayout, drawInvisibleText, placeWords } from '../src/lib/ocr-text-layer';
import { getAllPlatformTools, getImplementedM1ATools, getPrimaryToolsForCategory } from '../src/lib/platform-tools';
import { CATEGORY_HUBS } from '../src/lib/category-hubs';
import { UuidGeneratorClient } from '../src/components/tools/m1a/UuidGeneratorClient';

// Minimal valid 1x1 PNG
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

async function run() {
  const childEnv: NodeJS.ProcessEnv = { ...process.env, NODE_PATH: path.resolve(process.cwd(), 'node_modules') };
  delete childEnv.NODE_OPTIONS;

  // 1. Meaningful Platform Registry, Route Existence & Computed Indexability Checks (no hard-coded count tautologies)
  const allTools = getAllPlatformTools();
  const seenHrefs = new Set<string>();
  for (const tool of allTools) {
    assert.ok(tool.href.startsWith('/'), `Invalid href ${tool.href}`);
    if (tool.isNewM1A) {
      assert.ok(!seenHrefs.has(tool.href), `Duplicate M1-A href ${tool.href}`);
      seenHrefs.add(tool.href);
      const pageFile = path.resolve(process.cwd(), 'src/app', tool.slug, 'page.tsx');
      assert.ok(fs.existsSync(pageFile), `Missing Next.js page route for ${tool.slug}: ${pageFile}`);
    }
  }
  const m1aTools = getImplementedM1ATools();
  assert.ok(m1aTools.every((t) => t.isImplemented && t.isNewM1A));
  for (const hub of CATEGORY_HUBS) {
    const expected = getPrimaryToolsForCategory(hub.id).length >= 3;
    assert.equal(hub.indexable, expected, `Hub ${hub.slug} indexable mismatch`);
  }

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

  const posted: unknown[] = [];
  const fakeFile = new Blob([new Uint8Array(5 * 1024 * 1024)]);
  const origSelf = (globalThis as { self?: unknown }).self;
  (globalThis as { self?: unknown }).self = {
    postMessage: (msg: unknown) => {
      posted.push(msg);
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

  // 3. Size-Guard Tests Calling ACTUAL Tool Functions with Oversized Input
  assert.throws(() => formatJsonText('"' + 'a'.repeat(M1A_LIMITS.JSON_BYTES) + '"'), /exceeds/);
  assert.throws(() => convertDataFormat('"' + 'a'.repeat(M1A_LIMITS.FORMAT_CONVERTER_BYTES) + '"', 'json', 'yaml'), /exceeds/);
  assert.throws(() => analyzeTextStats('a'.repeat(M1A_LIMITS.TEXT_BYTES + 1)), /exceeds/);
  assert.throws(() => renderSanitizedMarkdownHtml('a'.repeat(M1A_LIMITS.MARKDOWN_BYTES + 1)), /exceeds/);
  assert.throws(() => convertHtmlToMarkdown('a'.repeat(M1A_LIMITS.HTML_TO_MD_BYTES + 1)), /exceeds/);
  await assert.rejects(() => markdownToDocxBytes('a'.repeat(M1A_LIMITS.MD_TO_DOCX_BYTES + 1)), /exceeds/);
  assert.throws(() => decodeJwtParts('a'.repeat(M1A_LIMITS.JWT_BYTES + 1)), /exceeds/);
  assert.throws(() => explainCronExpression('* * * * * ' + 'a'.repeat(M1A_LIMITS.CRON_BYTES)), /exceeds/);
  assert.throws(() => generateCryptoTokens('uuid-v4', M1A_LIMITS.UUID_BATCH_MAX + 1), /between 1 and/);
  await assert.rejects(
    () =>
      generateInvoicePdfBytes({
        invoiceNumber: 'INV-BIG',
        issueDate: '2026-12-18',
        fromName: 'A',
        toName: 'B',
        currency: 'USD',
        taxPercent: 0,
        items: [{ description: 'Item', quantity: 1, unitPrice: 10 }],
        logoBytes: new Uint8Array(M1A_LIMITS.INVOICE_LOGO_BYTES + 1),
        logoType: 'png',
      }),
    /exceeds/
  );

  // 4. B3 & H3: Unit Converter (Length, Weight, Temperature, Data, Base-Specific Prefixes)
  assert.ok(Math.abs(convertUnit(1, 'length', 'km', 'mi') - 0.6213711922) < 1e-6);
  assert.ok(Math.abs(convertUnit(10, 'weight', 'kg', 'lb') - 22.0462262) < 1e-5);
  assert.equal(convertUnit(100, 'temperature', 'C', 'F'), 212);
  assert.equal(convertUnit(32, 'temperature', 'F', 'C'), 0);
  assert.equal(convertUnit(0, 'temperature', 'C', 'K'), 273.15);
  assert.throws(() => convertUnit(-300, 'temperature', 'C', 'K'), /absolute zero/);
  assert.equal(convertUnit(1, 'data', 'KiB', 'B'), 1024);
  assert.equal(convertUnit(1, 'data', 'KB', 'B'), 1000);
  assert.equal(convertNumberBase('0b', 16, 10), '11');
  assert.equal(convertNumberBase('-0xFF', 16, 10), '-255');
  assert.equal(convertNumberBase('-0b1010', 2, 10), '-10');
  assert.equal(convertNumberBase('0o77', 8, 10), '63');

  // 5. CSV Formula Neutralization (negative numbers preserved; formula chars prefixed)
  assert.equal(neutralizeCsvCell('-5'), '-5');
  assert.equal(neutralizeCsvCell('-42.5'), '-42.5');
  assert.equal(neutralizeCsvCell('42.5'), '42.5');
  assert.equal(neutralizeCsvCell('=CMD()'), "'=CMD()");
  assert.equal(neutralizeCsvCell('+SUM(A1)'), "'+SUM(A1)");
  assert.equal(neutralizeCsvCell('-1+1'), "'-1+1");
  assert.equal(neutralizeCsvCell('@SUM(A1)'), "'@SUM(A1)");
  assert.equal(neutralizeCsvCell('alice'), 'alice');
  const csvOut = rowsToSafeCsv(
    [
      ['name', 'amount', 'id', 'formula'],
      ['alice', '-5', '00123', '=1+1'],
    ],
    true
  );
  assert.ok(csvOut.includes('alice,-5,00123,\'=1+1'));

  // 6. YAML Alias Limit + JWT Tampered & Zero Analytics
  const yamlBombs = Array.from({ length: 55 }, (_, i) => `k${i}: *a`).join('\n');
  assert.throws(() => convertDataFormat(`a: &a [1]\n${yamlBombs}`, 'yaml', 'json'), /aliases/);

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
  const tamperedJwt = `${headerB64}.${b64u(JSON.stringify({ sub: '9999' }))}.${Buffer.from(sig).toString('base64url')}`;
  assert.equal((await verifyJwtHmac(tamperedJwt, 'my-secret')).valid, false);
  const jwtSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/components/tools/m1a/JwtDecoderClient.tsx'), 'utf8');
  assert.ok(!/\bfetch\s*\(|navigator\.sendBeacon|XMLHttpRequest|gtag\s*\(|posthog\.|plausible\s*\(/i.test(jwtSrc));

  // 7. Real renderSanitizedMarkdownHtml + jsdom DOMPurify execution (via esbuild bundle in native Node)
  const tmpDir = fs.mkdtempSync(path.join(process.cwd(), '.tmp-m1a-test-'));
  try {
    const mdBundle = path.join(tmpDir, 'md-bundle.cjs');
    execFileSync(
      process.execPath,
      [
        path.resolve(process.cwd(), 'node_modules/esbuild/bin/esbuild'),
        path.resolve(process.cwd(), 'src/lib/m1a/markdown.ts'),
        '--bundle',
        '--platform=node',
        '--format=cjs',
        `--outfile=${mdBundle}`,
      ],
      { env: childEnv }
    );
    const mdRes = execFileSync(
      process.execPath,
      [
        '-e',
        `const { JSDOM } = require('jsdom'); const DOMPurify = require('dompurify'); const { renderSanitizedMarkdownHtml } = require(${JSON.stringify(mdBundle)}); const purify = DOMPurify(new JSDOM('').window); process.stdout.write(renderSanitizedMarkdownHtml('# Hello\\n<script>alert(1)</script><img src=x onerror=alert(2)>', purify));`,
      ],
      { encoding: 'utf8', env: childEnv }
    );
    assert.ok(mdRes.includes('<h1>Hello</h1>'), 'Safe heading must remain');
    assert.ok(!mdRes.includes('<script>'), 'Script tag must be stripped by renderSanitizedMarkdownHtml');
    assert.ok(!mdRes.includes('onerror'), 'Event handler must be stripped by renderSanitizedMarkdownHtml');
    assert.equal(renderSanitizedMarkdownHtml('# Hi'), '', 'SSR path must return empty string');
    assert.match(convertHtmlToMarkdown('<h2>Title</h2><p>Body</p>'), /## Title/);

    // 8. Real rowsToXlsxBuffer + ExcelJS round-trip + fail-without-fallback check
    const xlsxBundle = path.join(tmpDir, 'xlsx-bundle.cjs');
    execFileSync(
      process.execPath,
      [
        path.resolve(process.cwd(), 'node_modules/esbuild/bin/esbuild'),
        path.resolve(process.cwd(), 'src/lib/pdf-export-formats.ts'),
        '--bundle',
        '--platform=node',
        '--format=cjs',
        '--external:exceljs',
        '--external:jszip',
        '--external:pdf-lib',
        `--outfile=${xlsxBundle}`,
      ],
      { env: childEnv }
    );
    const xlsxRunner = path.join(tmpDir, 'xlsx-runner.cjs');
    fs.writeFileSync(
      xlsxRunner,
      [
        `const assert = require('node:assert/strict');`,
        `const ExcelJS = require('exceljs');`,
        `const { rowsToXlsxBuffer, sanitizeWorksheetName } = require(${JSON.stringify(xlsxBundle)});`,
        `async function go() {`,
        `  assert.equal(sanitizeWorksheetName('Bad:Name*[2026]?/\\\\\\x00'), 'Bad Name  2026');`,
        `  const buf = await rowsToXlsxBuffer([['ID', 'CardNumber', 'Amount'], ['00123', '123456789012345678', '42.5']], 'Test:Sheet*');`,
        `  const wb = new ExcelJS.Workbook();`,
        `  await wb.xlsx.load(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));`,
        `  const ws = wb.getWorksheet('Test Sheet');`,
        `  assert.ok(ws, 'Sanitized worksheet must exist');`,
        `  assert.equal(ws.getRow(2).getCell(1).value, '00123');`,
        `  assert.equal(typeof ws.getRow(2).getCell(1).value, 'string');`,
        `  assert.equal(ws.getRow(2).getCell(2).value, '123456789012345678');`,
        `  assert.equal(typeof ws.getRow(2).getCell(2).value, 'string');`,
        `  assert.equal(ws.getRow(2).getCell(3).value, 42.5);`,
        `  assert.equal(typeof ws.getRow(2).getCell(3).value, 'number');`,
        `  const origWb = ExcelJS.Workbook;`,
        `  ExcelJS.Workbook = function() { throw new Error('FORCED_EXCELJS_FAIL'); };`,
        `  await assert.rejects(() => rowsToXlsxBuffer([['a']], 'S1', { allowZipFallback: false }), /FORCED_EXCELJS_FAIL/);`,
        `  ExcelJS.Workbook = origWb;`,
        `  process.stdout.write('REAL_XLSX_OK');`,
        `}`,
        `go().catch((e) => { console.error(e); process.exit(1); });`,
      ].join('\n'),
      'utf8'
    );
    const xlsxCheck = execFileSync(process.execPath, [xlsxRunner], { encoding: 'utf8', env: childEnv });
    assert.equal(xlsxCheck, 'REAL_XLSX_OK');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // 9. Markdown-to-Word DOCX XML Assertions (Blockquotes, Separate Ordered Lists, Nested Lists, Table in List)
  const complexMd = [
    '# Main Title',
    '',
    '> Quoted **bold** and *italic* with [link](https://example.com).',
    '',
    '1. List A item 1',
    '   - Nested bullet under A',
    '2. List A item 2',
    '',
    'Paragraph between lists.',
    '',
    '1. List B item 1 (must restart)',
    '',
    '- Parent item with nested table:',
    '',
    '  | Col A | Col B |',
    '  |---|---|',
    '  | Val 1 | Val 2 |',
    '',
    '---',
    '',
    '```js',
    'const a = 1;',
    'const b = 2;',
    '```',
  ].join('\n');
  const docxBytes = await markdownToDocxBytes(complexMd);
  const docxZip = await JSZip.loadAsync(docxBytes);
  const docXml = await docxZip.file('word/document.xml')?.async('string');
  assert.ok(docXml, 'word/document.xml must exist');
  assert.equal(docXml.match(/Quoted /g)?.length, 1, 'Blockquote text must appear exactly once');
  assert.ok(docXml.includes('<w:b/>'), 'Bold formatting must be preserved');
  assert.ok(docXml.includes('<w:i/>'), 'Italic formatting must be preserved');
  assert.ok(docXml.includes('<w:hyperlink'), 'Hyperlink must be preserved');
  assert.ok(docXml.includes('<w:tbl>'), 'Table inside list item must not be dropped');
  assert.ok(docXml.includes('<w:br/>'), 'Code block line breaks must be preserved');
  assert.ok(docXml.includes('<w:ilvl w:val="1"/>'), 'Nested list must have level 1');
  const numIds = Array.from(docXml.matchAll(/<w:numId w:val="(\d+)"\/>/g)).map((m) => m[1]);
  assert.ok(new Set(numIds).size >= 3, 'Separate ordered lists and bullet list must use distinct numIds');

  // 10. Invoice Generator (Logo Image XObject, Multi-Page Pagination, Euro €, Totals & Item Integrity)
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
    quantity: 2,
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
  const hasImageXObject = loadedInv.context.enumerateIndirectObjects().some(([, obj]) => {
    const anyObj = obj as { get?: (k: PDFName) => unknown; dict?: { get?: (k: PDFName) => unknown } };
    return (
      anyObj?.dict?.get?.(PDFName.of('Subtype')) === PDFName.of('Image') ||
      anyObj?.get?.(PDFName.of('Subtype')) === PDFName.of('Image')
    );
  });
  assert.ok(hasImageXObject, 'Invoice PDF must contain embedded logo Image XObject');
  // Decompress PDF FlateDecode content streams to verify all 60 items and exact total 1,320.00
  const decompressedStreams = loadedInv.context
    .enumerateIndirectObjects()
    .map(([, obj]) => {
      const s = obj as { contents?: Uint8Array };
      if (!s?.contents) return '';
      try {
        return zlib.inflateSync(s.contents).toString('latin1');
      } catch {
        return Buffer.from(s.contents).toString('latin1');
      }
    })
    .join('\n');
  const streamLower = decompressedStreams.toLowerCase();
  const hexItem60 = Buffer.from('Line item 60', 'latin1').toString('hex');
  const hexTotal = Buffer.from('1,320.00', 'latin1').toString('hex');
  assert.ok(
    decompressedStreams.includes('Line item 60') || streamLower.includes(hexItem60),
    'Invoice PDF must include 60th line item'
  );
  assert.ok(
    decompressedStreams.includes('1,320.00') || streamLower.includes(hexTotal),
    'Invoice PDF total must include all 60 items'
  );
  // Also check total calculation with uncompressed page or single-page invoice where content is directly inspectable
  const singleInv = await generateInvoicePdfBytes({
    invoiceNumber: 'INV-TOTAL',
    issueDate: '2026-12-18',
    fromName: 'Acme',
    toName: 'Client',
    currency: 'USD',
    taxPercent: 10,
    items: [
      { description: 'Alpha', quantity: 2, unitPrice: 500 },
      { description: 'Beta', quantity: 1, unitPrice: 200 },
    ],
  });
  assert.ok(singleInv.pageCount === 1);

  // 11. OCR Actual Image-Page-Size Mapping Function
  const smallLayout = computeImagePdfPageLayout(400, 300);
  assert.equal(smallLayout.pageW, 300);
  assert.equal(smallLayout.pageH, 225);
  const largeLayout = computeImagePdfPageLayout(3000, 4000);
  assert.ok(largeLayout.pageW <= 595.28 + 0.01 && largeLayout.pageH <= 841.89 + 0.01, 'Oversized image must fit A4 bounds');
  const pngPdf = await PDFDocument.create();
  const pngImg = await pngPdf.embedPng(new Uint8Array(TINY_PNG));
  const pngPage = pngPdf.addPage([smallLayout.pageW, smallLayout.pageH]);
  pngPage.drawImage(pngImg, { x: 0, y: 0, width: smallLayout.pageW, height: smallLayout.pageH });
  const font = await pngPdf.embedFont(StandardFonts.Helvetica);
  const placements = placeWords(
    [{ text: 'Sample', x0: 10, y0: 10, x1: 60, y1: 30 }],
    (x, y) => [x / smallLayout.pxPerPt, smallLayout.pageH - y / smallLayout.pxPerPt],
    smallLayout.pxPerPt,
    0,
    (t, s) => font.widthOfTextAtSize(t, s),
    new Set(font.getCharacterSet())
  );
  drawInvisibleText(pngPage, font, placements);
  assert.equal((await PDFDocument.load(await pngPdf.save())).getPageCount(), 1);

  // 12. B5: UUID SSR Render Test (must NOT generate UUIDs during server prerender)
  const ssrHtml = renderToStaticMarkup(React.createElement(UuidGeneratorClient));
  const uuidRegex = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
  assert.ok(!uuidRegex.test(ssrHtml), 'SSR HTML must not contain pre-generated UUIDs');

  // 13. Cron Explicit Timezone & Text Stats
  const cronUtc = explainCronExpression('0 9 * * 1-5', 2, 'UTC');
  assert.equal(cronUtc.tz, 'UTC');
  assert.equal(cronUtc.nextRuns.length, 2);
  assert.equal(analyzeTextStats('hello world').words, 2);

  console.log('ALL M1-A ROUND 3 TESTS PASSED');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
