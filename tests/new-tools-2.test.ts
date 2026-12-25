import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { CONTRACT_TEMPLATES, CONTRACT_TEMPLATES_INDEX } from '../src/lib/contract-templates';
import { fitRatio, insideTurned, moveRect, resizeRect, roundRect, turnedSize, type Rect } from '../src/lib/image-geometry';
import { markdownToPdf } from '../src/lib/markdown-to-pdf';
import { agreementToDocx, agreementToPdf } from '../src/lib/nda-files';
import { lineStyles } from '../src/lib/nda-templates';
import { OCR_LANGUAGES } from '../src/lib/ocr-languages';
import { countsToCsv, describePageSize } from '../src/lib/page-count';
import { enlarge, fitMaskToEdges, toModelInput } from '../src/lib/remove-background';
import { EXAMPLE_RESUME, RESUME_COLORS, RESUME_STYLES, emptyResume, restoreResume, resumeHasText, resumeToPdf, type ResumeStyle } from '../src/lib/resume';
import { decodeText, textToPdf } from '../src/lib/text-to-pdf';

if (!fs.existsSync('public/fonts')) execFileSync('node', ['scripts/copy-tool-assets.mjs']);
const loadFont = async (file: string) => fs.readFileSync(`public/fonts/${file}`);
const LOOK = { paper: 'a4', family: 'sans', size: 11, margin: 56, pageNumbers: true, loadFont } as const;

async function readPages(bytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.js');
  const doc = await pdfjs.getDocument({ data: bytes.slice(), useSystemFonts: true }).promise;
  const pages: { text: string; links: string[] }[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const { items } = await page.getTextContent();
    const notes = (await page.getAnnotations()) as { url?: string }[];
    pages.push({
      text: (items as { str: string }[]).map((t) => t.str).join(' ').replace(/\s+/g, ' '),
      links: notes.flatMap((n) => (n.url ? [n.url] : [])),
    });
  }
  return pages;
}

async function textPdf() {
  const { bytes, pages, missing } = await textToPdf('First line\n\nΚαλημέρα Привет Zażółć\n\fSecond page', LOOK);
  const read = await readPages(bytes);
  assert.equal(pages, 2);
  assert.equal(read.length, 2);
  assert.match(read[0].text, /First line.*Καλημέρα Привет Zażółć/);
  assert.match(read[1].text, /Second page/);
  assert.deepEqual(missing, []);
  assert.ok(bytes.length < 200_000, `only the used letters may be in the file, got ${bytes.length} bytes`);

  assert.ok((await textToPdf('Fine 😀', LOOK)).missing.length > 0, 'a skipped emoji must be reported');
  await assert.rejects(textToPdf('یہ اردو ہے', LOOK), /cannot show/);

  assert.equal(decodeText(new Uint8Array([0xef, 0xbb, 0xbf, 0x68, 0x69])), 'hi');
  assert.equal(decodeText(new Uint8Array([0xff, 0xfe, 0x68, 0, 0x69, 0])), 'hi', 'Notepad "Unicode" files are UTF-16');
}

async function markdownPdf() {
  const md = '# Title\n\nSome **bold** and [a link](https://example.com/x).\n\n- [x] Done\n- one\n\n| A | B |\n|---|---|\n| c1 | d1 |\n\n```\ncode here\n```\n';
  const [page] = await readPages((await markdownToPdf(md, LOOK)).bytes);
  for (const part of ['Title', 'bold', 'a link', 'Done', 'one', 'c1', 'd1', 'code here']) assert.ok(page.text.includes(part), `missing: ${part}`);
  assert.ok(!page.text.includes('**') && !page.text.includes('|---'), 'Markdown signs must not show');
  assert.deepEqual(page.links, ['https://example.com/x']);
  const bad = await readPages((await markdownToPdf('[x](javascript:alert(1)) text', LOOK)).bytes);
  assert.deepEqual(bad[0].links, [], 'script links must not get into the PDF');
}

async function resume() {
  for (const style of Object.keys(RESUME_STYLES) as ResumeStyle[]) {
    const { bytes, pages, missing } = await resumeToPdf(EXAMPLE_RESUME, { style, color: RESUME_COLORS[0], paper: 'a4', photo: null, loadFont });
    const text = (await readPages(bytes)).map((p) => p.text).join(' ');
    assert.equal(pages, 1, `${style}: the example fits on one page`);
    assert.deepEqual(missing, []);
    for (const part of [EXAMPLE_RESUME.email, EXAMPLE_RESUME.jobs[0].title, EXAMPLE_RESUME.education[0].place]) {
      assert.ok(text.includes(part), `${style}: missing ${part}`);
    }
  }
  assert.equal(resumeHasText(emptyResume()), false);
  assert.deepEqual(restoreResume(JSON.parse(JSON.stringify(EXAMPLE_RESUME))), EXAMPLE_RESUME);
  assert.equal(restoreResume('nonsense'), null);
  assert.doesNotThrow(() => restoreResume({ name: 5, jobs: [null, 'x'], extra: {} }));
}

function geometry() {
  const bounds = { w: 1000, h: 600 };
  const inside = (r: Rect) => r.x >= -1e-6 && r.y >= -1e-6 && r.x + r.w <= bounds.w + 1e-6 && r.y + r.h <= bounds.h + 1e-6;
  const start = { x: 100, y: 100, w: 300, h: 200 };
  assert.deepEqual(moveRect(start, -500, 5000, bounds), { x: 0, y: 400, w: 300, h: 200 });
  for (const ratio of [1, 16 / 9, 35 / 45]) {
    const fitted = fitRatio(start, ratio, bounds);
    assert.ok(inside(fitted) && Math.abs(fitted.w / fitted.h - ratio) < 1e-6);
    for (const handle of ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'] as const) {
      for (const [dx, dy] of [[900, 900], [-900, -900], [37, -11]]) {
        const r = resizeRect(fitted, handle, dx, dy, bounds, ratio);
        assert.ok(inside(r) && r.w > 0 && r.h > 0, `${handle} left the picture`);
        assert.ok(Math.abs(r.w / r.h - ratio) < 0.01, `${handle} lost the shape`);
      }
    }
  }
  const whole = roundRect({ x: 999.7, y: 0, w: 0.2, h: 600.4 }, bounds);
  assert.ok(inside(whole) && whole.w >= 1 && Number.isInteger(whole.w));

  const turn = { quarters: 0, flipX: false, flipY: false, angle: 0 };
  assert.deepEqual(turnedSize(bounds, { ...turn, quarters: 1 }), { w: 600, h: 1000 });
  assert.deepEqual(turnedSize(bounds, { ...turn, flipX: true }), bounds);
  // After straightening, every corner of the result must lie inside the turned picture.
  for (const size of [bounds, { w: 600, h: 1000 }, { w: 3000, h: 200 }]) {
    for (const degrees of [-45, -10, 0.5, 30]) {
      const inner = insideTurned(size, degrees);
      const a = (degrees * Math.PI) / 180;
      for (const [cx, cy] of [[1, 1], [1, -1]]) {
        const [x, y] = [(cx * inner.w) / 2, (cy * inner.h) / 2];
        assert.ok(Math.abs(x * Math.cos(a) + y * Math.sin(a)) <= size.w / 2 + 1e-6, 'empty corner');
        assert.ok(Math.abs(-x * Math.sin(a) + y * Math.cos(a)) <= size.h / 2 + 1e-6, 'empty corner');
      }
    }
  }
}

function background() {
  const input = toModelInput(new Uint8ClampedArray(320 * 320 * 4).fill(255));
  assert.equal(input.length, 3 * 320 * 320);
  const flat = enlarge(new Float32Array(4).fill(0.5), 2, 5, 3);
  assert.equal(flat.length, 15);
  assert.ok(flat.every((v) => Math.abs(v - 0.5) < 1e-6));

  // A blurry mask edge moves to the sharp edge in the picture.
  const w = 40, h = 10;
  const grey = new Float32Array(w * h).map((_, i) => (i % w < 20 ? 0 : 1));
  const mask = new Float32Array(w * h).map((_, i) => Math.min(1, Math.max(0, ((i % w) - 15) / 10)));
  const fitted = fitMaskToEdges(mask, grey, w, h, 6);
  const at = (x: number) => fitted[5 * w + x];
  assert.ok(at(20) - at(19) > mask[5 * w + 20] - mask[5 * w + 19] + 0.2, 'the edge must get sharper');
}

async function contracts() {
  for (const t of CONTRACT_TEMPLATES) {
    const lines = lineStyles(t.text);
    const headings = lines.filter((l) => l.style === 'heading').map((l) => parseInt(l.text, 10));
    assert.deepEqual(headings, headings.map((_, i) => i + 1), `${t.slug}: clause numbers`);
    assert.equal(lines.filter((l) => /^\d+\. /.test(l.text) && l.style !== 'heading').length, 0, `${t.slug}: a heading is not recognised`);
    assert.equal(lines.filter((l) => l.text.startsWith('Signature:')).length, 2, `${t.slug}: two signatures`);
    assert.equal((t.text.match(/\[/g) ?? []).length, (t.text.match(/\]/g) ?? []).length, `${t.slug}: brackets`);
    const pdf = await agreementToPdf(t.text, 'a4');
    const text = (await readPages(pdf)).map((p) => p.text).join(' ');
    assert.ok(text.includes(lines[0].text) && text.includes('Signature:'));
    assert.ok((await agreementToDocx(t.text, 'letter')).size > 5000);
  }
  const metas = [CONTRACT_TEMPLATES_INDEX, ...CONTRACT_TEMPLATES];
  for (const m of metas) {
    assert.ok(m.metaTitle.length <= 60, m.metaTitle);
    assert.ok(m.metaDescription.length >= 120 && m.metaDescription.length <= 160, `${m.metaTitle}: ${m.metaDescription.length}`);
  }
  assert.equal(new Set(metas.map((m) => m.metaTitle)).size, metas.length);
}

function pageCounter() {
  assert.equal(describePageSize(595.28, 841.89), 'A4 portrait');
  assert.equal(describePageSize(792, 612), 'US Letter landscape');
  assert.equal(describePageSize(300, 300), '106 × 106 mm');
  const csv = countsToCsv([
    { name: 'a,"b".pdf', pages: 3, size: 'A4 portrait', bytes: 2048 },
    { name: '=SUM(A1).pdf', pages: 4, size: 'A5 portrait', bytes: 1024 },
    { name: 'locked.pdf', bytes: 1024, error: 'Needs a password' },
  ]).split('\r\n');
  assert.equal(csv[1], '"a,""b"".pdf",3,A4 portrait,2');
  assert.ok(csv[2].startsWith("'=SUM"), 'a file name must not become a formula');
  assert.match(csv[3], /Needs a password/);
  assert.equal(csv[4], 'Total,7,,');
}

/** Every page of this batch: SEO limits, and the languages named in the copy. */
function pages() {
  for (const slug of ['remove-background', 'image-to-text', 'crop-image', 'rotate-image', 'text-to-pdf', 'markdown-to-pdf', 'resume-maker']) {
    const source = fs.readFileSync(`src/app/${slug}/page.tsx`, 'utf8');
    const title = /const title = ['"](.+)['"];/.exec(source)?.[1] ?? '';
    const description = /const description =\s+['"](.+)['"];/.exec(source)?.[1] ?? '';
    assert.ok(title.length > 20 && title.length <= 60, `${slug} title`);
    assert.ok(description.length >= 120 && description.length <= 160, `${slug} description`);
    assert.ok(fs.existsSync(`src/app/${slug}/opengraph-image.tsx`));
  }
  assert.equal(OCR_LANGUAGES.length, 14);
}

async function run() {
  await textPdf();
  await markdownPdf();
  await resume();
  geometry();
  background();
  await contracts();
  pageCounter();
  pages();
  console.log('new-tools-2.test.ts: all checks passed');
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
