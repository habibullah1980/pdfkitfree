import assert from 'node:assert/strict';
import { createCRC32, createMD5, createSHA256, createSHA512 } from 'hash-wasm';
import { PDFDocument } from 'pdf-lib';
import {
  analyzeTextStats,
  assertBatchLimit,
  assertByteLimit,
  assertFileLimit,
  convertDataFormat,
  convertHtmlToMarkdown,
  convertNumberBase,
  decodeJwtParts,
  explainCronExpression,
  formatJsonText,
  generateCryptoTokens,
  generateInvoicePdfBytes,
  M1A_LIMITS,
  markdownToDocxBytes,
  neutralizeCsvCell,
  renderSanitizedMarkdownHtml,
  sanitizeWinAnsi,
  verifyJwtHmac,
} from '../src/lib/m1a-utils';
import { rowsToXlsxBuffer } from '../src/lib/pdf-export-formats';
import { getAllPlatformTools, getImplementedM1ATools, getPrimaryToolsForCategory } from '../src/lib/platform-tools';
import { CATEGORY_HUBS, getIndexableNewCategoryHubs } from '../src/lib/category-hubs';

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

  // 2. Hash-WASM Incremental (4 MB chunks) + Known Test Vectors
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
  // Multi-chunk (> 4 MB) incremental vs single-shot equivalence
  const bigBuf = new Uint8Array(5 * 1024 * 1024);
  for (let i = 0; i < bigBuf.length; i += 4096) bigBuf[i] = (i >> 12) & 0xff;
  const singleSha = await createSHA256();
  singleSha.init(); singleSha.update(bigBuf);
  const chunkSha = await createSHA256();
  chunkSha.init();
  const CHUNK = 4 * 1024 * 1024;
  for (let off = 0; off < bigBuf.length; off += CHUNK) {
    chunkSha.update(bigBuf.subarray(off, Math.min(off + CHUNK, bigBuf.length)));
  }
  assert.equal(chunkSha.digest('hex'), singleSha.digest('hex'), 'Incremental 4 MB hashing must match single-shot');

  // 3. Input-Size & Batch Guards
  assert.throws(() => assertByteLimit('a'.repeat(100), 50, 'Test'), /exceeds/);
  assert.throws(() => assertFileLimit(M1A_LIMITS.CSV_BYTES + 1, M1A_LIMITS.CSV_BYTES, 'CSV'), /exceeds/);
  assert.throws(() => assertBatchLimit(M1A_LIMITS.UUID_BATCH_MAX + 1, M1A_LIMITS.UUID_BATCH_MAX, 'Batch'), /between 1 and/);

  // 4. JSON, Format Converter, CSV Neutralization, Unit Base Converter
  assert.equal(formatJsonText('{"b":1,"a":2}', { minify: true, sortKeys: true }), '{"a":2,"b":1}');
  const yamlOut = convertDataFormat('{"hello":"world"}', 'json', 'yaml');
  assert.match(yamlOut, /hello:\s*world/);
  const jsonFromXml = convertDataFormat('<root><item>ok</item></root>', 'xml', 'json');
  assert.match(jsonFromXml, /"item":\s*"ok"/);
  assert.equal(neutralizeCsvCell('=CMD()'), "'=CMD()");
  assert.equal(convertNumberBase('FF', 16, 10), '255');
  assert.equal(convertNumberBase('100000000000000000000000000000000', 10, 16), '4EE2D6D415B85ACEF8100000000');

  // 5. JWT Decoder & Local WebCrypto HS256 Verify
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

  // 6. UUID, Cron, Text, Markdown, HTML->MD, MD->DOCX, Invoice, ExcelJS XLSX
  assert.equal(generateCryptoTokens('uuid-v4', 3).length, 3);
  assert.equal(generateCryptoTokens('uuid-v7', 2).length, 2);
  const cron = explainCronExpression('0 9 * * 1-5', 3);
  assert.equal(cron.nextRuns.length, 3);
  assert.equal(analyzeTextStats('hello world').words, 2);

  const sanitized = renderSanitizedMarkdownHtml('# Hi\n<script>alert(1)</script>');
  assert.ok(!sanitized.includes('<script>'), 'XSS script tag must be stripped');
  assert.match(convertHtmlToMarkdown('<h2>Title</h2><p>Body</p>'), /## Title/);

  const docxBytes = await markdownToDocxBytes('# Heading\n\n- Item 1\n');
  assert.equal(docxBytes[0], 0x50); // 'P'
  assert.equal(docxBytes[1], 0x4b); // 'K' (ZIP/.docx)

  const winAnsi = sanitizeWinAnsi('Hello 世界');
  assert.equal(winAnsi.hadUnsupported, true);
  assert.equal(winAnsi.safe, 'Hello ??');
  const inv = await generateInvoicePdfBytes({
    invoiceNumber: 'INV-1',
    issueDate: '2026-12-17',
    fromName: 'Acme',
    toName: 'Client 世界',
    currency: 'USD',
    taxPercent: 10,
    items: [{ description: 'Work', quantity: 2, unitPrice: 50 }],
  });
  assert.equal(inv.hadUnsupportedChars, true);
  const loadedInv = await PDFDocument.load(inv.bytes);
  assert.equal(loadedInv.getPageCount(), 1);

  const xlsxBytes = await rowsToXlsxBuffer([
    ['Item', 'Amount'],
    ['Widget', '42.5'],
  ]);
  assert.equal(xlsxBytes[0], 0x50); // 'P'
  assert.equal(xlsxBytes[1], 0x4b); // 'K'

  console.log('ALL M1-A UNIT & FUNCTIONAL TESTS PASSED');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
