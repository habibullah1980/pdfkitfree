import assert from 'node:assert/strict';
import { getMovedToolPath, getAvailableTools } from '../src/lib/platform-tools';
import { TOOLS } from '../src/lib/tools';
import { buildSitemap } from '../src/lib/sitemap-urls';
import { M1A_GUIDES } from '../src/lib/m1a-guides';
import { M1A_SEO } from '../src/lib/m1a-seo';
import { convertDataFormat } from '../src/lib/m1a/format-converter';
import { convertHtmlToMarkdown } from '../src/lib/m1a/html-to-markdown';
import { convertNumberBase, convertUnit } from '../src/lib/m1a/unit-converter';
import { explainCronExpression } from '../src/lib/m1a/cron';
import { formatJsonText } from '../src/lib/m1a/json';

async function main() {
  const sitePaths = new Set(buildSitemap(false).map((e) => new URL(e.url).pathname));

  /* Old /tools/ addresses lead to the real page, never to a 404 or to themselves */
  assert.equal(getMovedToolPath('video-compressor'), '/video-compressor');
  assert.equal(getMovedToolPath('nda-esign'), '/nda-esign');
  assert.equal(getMovedToolPath('merge-pdf'), undefined, 'real /tools/ pages must not redirect');
  assert.equal(getMovedToolPath('no-such-tool'), undefined, 'unknown tools must stay a 404');
  for (const t of getAvailableTools()) {
    if (TOOLS.some((x) => x.slug === t.slug)) continue;
    const to = getMovedToolPath(t.slug);
    assert.ok(to && sitePaths.has(to), `/tools/${t.slug} goes to ${to}, which is not in the sitemap`);
  }

  /* Every tool page has its own advice, and its links work */
  assert.deepEqual(Object.keys(M1A_GUIDES).sort(), Object.keys(M1A_SEO).sort());
  const seen = new Set<string>();
  for (const [slug, sections] of Object.entries(M1A_GUIDES)) {
    const words = sections.flatMap((s) => s.paragraphs).join(' ').split(/\s+/).length;
    assert.ok(words >= 90, `${slug} advice has only ${words} words`);
    for (const p of sections.flatMap((s) => s.paragraphs)) {
      assert.ok(!seen.has(p), `${slug} repeats advice from another page`);
      seen.add(p);
    }
    for (const l of sections.flatMap((s) => s.links ?? [])) {
      assert.ok(sitePaths.has(l.href), `${slug} links to ${l.href}, which is not in the sitemap`);
      assert.notEqual(l.href, `/${slug}`, `${slug} links to itself`);
    }
  }

  /* The examples we print are what the tools return */
  const rows = (slug: string) => M1A_GUIDES[slug].flatMap((s) => s.table?.rows ?? []);
  for (const [bad] of rows('json-toolkit')) assert.throws(() => formatJsonText(bad), `${bad} should be invalid JSON`);
  for (const [xml, json] of rows('format-converter')) {
    assert.deepEqual(JSON.parse(convertDataFormat(xml, 'xml', 'json')), JSON.parse(json), xml);
  }
  assert.throws(() => convertDataFormat('a:\n\tb: 1', 'yaml', 'json'), 'tabs should fail in YAML');
  assert.deepEqual(JSON.parse(convertDataFormat('v: 1.10', 'yaml', 'json')), { v: 1.1 });
  for (const [html, md] of rows('html-to-markdown')) assert.equal(convertHtmlToMarkdown(html), md);
  assert.match(convertHtmlToMarkdown('<table><tr><td>a</td></tr></table>'), /<table>/, 'a table without a header stays HTML');

  const describe = (expr: string) => explainCronExpression(expr, 5, 'UTC').description;
  const cron = rows('cron-explainer').map(([e]) => describe(e));
  assert.deepEqual(cron, [
    'Every 5 minutes',
    'Every hour',
    'At 09:00 AM, Monday through Friday',
    'At 02:30 AM, only on Sunday',
    'At 12:00 AM, on day 1 of the month',
    'At 12:00 AM, on day 1 of the month, only in January',
  ]);

  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
  near(convertUnit(1, 'length', 'mi', 'km'), 1.609344);
  near(convertUnit(1, 'length', 'in', 'cm'), 2.54);
  near(convertUnit(1, 'weight', 'lb', 'kg'), 0.45359237);
  near(convertUnit(1, 'weight', 'oz', 'g'), 28.349523125);
  near(convertUnit(100, 'temperature', 'C', 'F'), 212);
  near(convertUnit(1, 'data', 'GiB', 'GB'), 1.073741824);
  assert.equal(Math.floor(convertUnit(1, 'data', 'TB', 'GiB')), 931);
  assert.equal(convertNumberBase('255', 10, 16), 'FF');

  const prettier = await import('prettier');
  const parsers = ['babel', 'babel', 'css'];
  for (const [i, [before, after]] of Array.from(rows('code-formatter').entries())) {
    assert.equal((await prettier.format(before, { parser: parsers[i] })).trim(), after);
  }

  console.log('seo-indexing.test.ts: all checks passed');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
