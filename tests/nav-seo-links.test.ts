import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getFooterColumns } from '../src/lib/footer-links';
import { buildSitemap } from '../src/lib/sitemap-urls';
import { M1A_SEO } from '../src/lib/m1a-seo';
import { getImplementedM1ATools, getToolBySlug } from '../src/lib/platform-tools';
import { BLOG_POSTS, getBlogPostBySlug } from '../src/lib/blog-data';
import { TOOL_SEO_DATA } from '../src/lib/tool-content';
import { TOOLS } from '../src/lib/tools';
import { CATEGORY_HUBS } from '../src/lib/category-hubs';
import { HUB_CONTENT } from '../src/lib/hub-content';
import { watermarkPlacement } from '../src/lib/watermark-placement';
import {
  IMAGE_SIZE_TARGETS,
  SIZE_TARGETS,
  VIDEO_SIZE_TARGETS,
  getImageSizeAdvice,
  getPdfSizeAdvice,
  getVideoSizeAdvice,
  longestClipSec,
  videoBudgetBps,
  videoHeightCap,
} from '../src/lib/size-targets';

async function main() {
  /* Redirects for the merged categories (nav spec 7.2) */
  const configUrl = pathToFileURL(path.join(process.cwd(), 'next.config.mjs')).href;
  const config = (await import(configUrl)).default as { redirects: () => Promise<{ source: string; destination: string; permanent: boolean }[]> };
  const redirects = await config.redirects();
  const expected: Record<string, string> = {
    '/audio-tools': '/video-tools',
    '/design-tools': '/image-tools',
    '/data-tools': '/developer-tools',
    '/document-tools': '/text-tools',
    '/email-tools': '/all-tools',
    '/sign-pdf': '/tools/sign-pdf',
  };
  for (const [source, destination] of Object.entries(expected)) {
    const r = redirects.find((x) => x.source === source);
    assert.ok(r, `redirect missing for ${source}`);
    assert.equal(r.destination, destination, `${source} goes to the wrong page`);
    assert.equal(r.permanent, true, `${source} must be a 301`);
    const page = path.join(process.cwd(), 'src', 'app', source.slice(1), 'page.tsx');
    assert.ok(!fs.existsSync(page), `${source} still has a page, which would shadow the redirect`);
  }

  /* Footer: no link twice, AI only when enabled, Blog present */
  for (const ai of [false, true]) {
    const hrefs = getFooterColumns(ai).flatMap((c) => c.links.map((l) => l.href));
    assert.equal(new Set(hrefs).size, hrefs.length, `footer has a duplicate link (aiEnabled=${ai})`);
    assert.equal(hrefs.includes('/ai'), ai, `footer AI link wrong (aiEnabled=${ai})`);
    assert.ok(hrefs.includes('/blog'), 'footer must link the blog');
  }

  /* Sitemap matches seo/sitemap-after-launch.xml (SEO acceptance 20) */
  const fixture = fs.readFileSync(path.join(process.cwd(), 'tests', 'fixtures', 'sitemap-after-launch.xml'), 'utf8');
  const want = Array.from(fixture.matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]).sort();
  const got = buildSitemap(false).map((e) => e.url).sort();
  const missing = want.filter((u) => !got.includes(u));
  const extra = got.filter((u) => !want.includes(u));
  assert.deepEqual({ missing, extra }, { missing: [], extra: [] }, 'sitemap differs from the expected list');
  assert.equal(new Set(got).size, got.length, 'sitemap has duplicate URLs');
  const withAi = buildSitemap(true).map((e) => e.url);
  assert.ok(withAi.some((u) => u.endsWith('/ai')), '/ai should be in the sitemap when AI is on');

  /* Copy for the 15 new tools (SEO spec B2/B4) */
  const m1 = getImplementedM1ATools().map((t) => t.slug).sort();
  assert.deepEqual(Object.keys(M1A_SEO).sort(), m1, 'every new tool needs SEO copy, and nothing else');
  for (const [slug, seo] of Object.entries(M1A_SEO)) {
    assert.ok(seo.title.length <= 60, `${slug} title is ${seo.title.length} characters`);
    assert.ok(seo.title.endsWith('| PDFKitFree'), `${slug} title must end with the brand`);
    assert.ok(seo.description.length >= 140 && seo.description.length <= 155, `${slug} description is ${seo.description.length} characters`);
    assert.ok(seo.faqs.length >= 4, `${slug} needs at least 4 FAQs`);
    assert.ok(seo.faqs.some((f) => f.question === 'Is my data uploaded?'), `${slug} needs the privacy FAQ`);
    assert.equal(seo.howTo.length, 3, `${slug} needs 3 steps`);
  }

  /* Related links must resolve, otherwise they are dropped or lead to a 404 */
  for (const [slug, seo] of Object.entries(TOOL_SEO_DATA)) {
    for (const r of seo.relatedToolSlugs) assert.ok(getToolBySlug(r), `${slug} links to unknown tool ${r}`);
    if (seo.relatedBlogSlug) assert.ok(getBlogPostBySlug(seo.relatedBlogSlug), `${slug} links to unknown guide`);
  }
  for (const post of BLOG_POSTS) {
    for (const r of post.relatedToolSlugs ?? []) assert.ok(getToolBySlug(r), `${post.slug} links to unknown tool ${r}`);
    for (const r of post.relatedPostSlugs ?? []) {
      assert.ok(getBlogPostBySlug(r) && r !== post.slug, `${post.slug} links to a wrong guide ${r}`);
    }
  }

  /* The main PDF pages: search copy and working in-text links */
  const sitePaths = new Set(buildSitemap(false).map((e) => new URL(e.url).pathname));
  for (const slug of [
    'extract-pages', 'compress-pdf', 'merge-pdf', 'sign-pdf', 'split-pdf', 'remove-pages',
    'extract-text', 'annotate-pdf', 'add-watermark', 'validate-signature',
    'pdf-to-word', 'word-to-pdf', 'excel-to-pdf', 'powerpoint-to-pdf', 'jpg-to-pdf',
    'png-to-pdf', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-excel', 'unlock-pdf',
    'protect-pdf', 'redact-pdf', 'ocr-pdf', 'rotate-pdf', 'organize-pdf',
    'add-page-numbers', 'crop-pdf', 'fill-pdf-form', 'image-to-pdf',
  ]) {
    const tool = TOOLS.find((t) => t.slug === slug)!;
    const seo = TOOL_SEO_DATA[slug];
    assert.ok(tool.metaTitle.length <= 60, `${slug} title is ${tool.metaTitle.length} characters`);
    assert.ok(tool.metaDescription.length >= 120 && tool.metaDescription.length <= 160, `${slug} description is ${tool.metaDescription.length} characters`);
    assert.ok(seo.faqs.length >= 6, `${slug} needs at least 6 FAQs`);
    assert.ok(seo.sections?.length, `${slug} needs an advice section`);
  }
  for (const [slug, seo] of Object.entries(TOOL_SEO_DATA)) {
    for (const l of (seo.sections ?? []).flatMap((x) => x.links ?? [])) {
      assert.ok(sitePaths.has(l.href), `${slug} links to ${l.href}, which is not in the sitemap`);
      assert.notEqual(l.href, `/tools/${slug}`, `${slug} links to itself`);
    }
  }

  /* Every guide can be reached from another guide, and no two pages compete with the same title */
  const linkedGuides = new Set(BLOG_POSTS.flatMap((p) => p.relatedPostSlugs ?? []));
  for (const post of BLOG_POSTS) assert.ok(linkedGuides.has(post.slug), `no other guide links to ${post.slug}`);
  const titles = [...TOOLS.map((t) => t.metaTitle), ...BLOG_POSTS.map((p) => p.seoTitle ?? p.title)];
  assert.equal(new Set(titles).size, titles.length, 'two pages share a title');

  /* Links inside guides resolve */
  for (const post of BLOG_POSTS) {
    for (const l of (post.sections ?? []).flatMap((x) => x.links ?? [])) {
      assert.ok(sitePaths.has(l.href), `${post.slug} links to ${l.href}, which is not in the sitemap`);
    }
  }

  /* No title or guide description is cut off in search results */
  for (const t of TOOLS) assert.ok(t.metaTitle.length <= 60, `${t.slug} title is ${t.metaTitle.length} characters`);
  for (const post of BLOG_POSTS) {
    const title = post.seoTitle ?? `${post.title} | PDFKitFree`;
    assert.ok(title.length <= 60, `${post.slug} title is ${title.length} characters`);
    assert.ok(post.excerpt.length <= 160, `${post.slug} description is ${post.excerpt.length} characters`);
  }

  /* Share files: linked from the guides, and no claim that the file stays on the device */
  const sharePage = fs.readFileSync(path.join(process.cwd(), 'src', 'app', 'share-files', 'page.tsx'), 'utf8');
  for (const [, slug] of Array.from(sharePage.matchAll(/href: '\/blog\/([^']+)'/g))) {
    const post = getBlogPostBySlug(slug);
    assert.ok(post, `/share-files links to unknown guide ${slug}`);
    assert.equal(post.primaryToolHref, '/share-files', `${slug} must lead back to /share-files`);
  }
  for (const post of BLOG_POSTS.filter((p) => p.primaryToolHref === '/share-files')) {
    assert.ok(sharePage.includes(`/blog/${post.slug}`), `/share-files must link to ${post.slug}`);
  }
  for (const t of BLOG_POSTS.flatMap((p) => (p.sections ?? []).flatMap((x) => x.table ?? []))) {
    assert.ok(t.rows.every((r) => r.length === t.head.length), `a comparison table has uneven rows: ${t.head.join(', ')}`);
  }
  assert.ok(sharePage.includes('shareNote='), '/share-files sends files away, so the default share text is wrong for it');

  /* Category pages: enough text, and links that work */
  for (const hub of CATEGORY_HUBS) {
    const c = HUB_CONTENT[hub.id];
    assert.ok(hub.metaTitle.length <= 60 && hub.metaDescription.length <= 160, `${hub.slug} title or description is too long`);
    assert.ok(c.picks.length >= 6 && c.faqs.length >= 4, `${hub.slug} needs more text`);
    for (const p of c.picks) assert.ok(sitePaths.has(p.href), `${hub.slug} links to ${p.href}, which is not in the sitemap`);
  }

  /* The watermark is centred and stays on the page, however long the text is */
  for (const [w, h] of [[595, 842], [842, 595], [300, 300]]) {
    for (const chars of [5, 12, 40, 200]) {
      const widthAt = (s: number) => chars * s * 0.65;
      const { x, y, size } = watermarkPlacement(w, h, widthAt);
      const c = Math.SQRT1_2;
      const [tw, th] = [widthAt(size), size * 0.7];
      const xs = [x, x + c * tw, x - c * th, x + c * tw - c * th];
      const ys = [y, y + c * tw, y + c * th, y + c * tw + c * th];
      const label = `watermark ${chars} characters on ${w}x${h}`;
      assert.ok(Math.min(...xs) >= 0 && Math.max(...xs) <= w && Math.min(...ys) >= 0 && Math.max(...ys) <= h, `${label} is cut off`);
      assert.ok(Math.abs((Math.min(...xs) + Math.max(...xs)) / 2 - w / 2) < 0.01, `${label} is off centre`);
      assert.ok(Math.abs((Math.min(...ys) + Math.max(...ys)) / 2 - h / 2) < 0.01, `${label} is off centre`);
    }
  }

  /* Every size page has its own advice */
  const advice = [
    ...SIZE_TARGETS.map(getPdfSizeAdvice),
    ...IMAGE_SIZE_TARGETS.map(getImageSizeAdvice),
    ...VIDEO_SIZE_TARGETS.map(getVideoSizeAdvice),
  ];
  for (const a of advice) assert.ok(a.paragraphs.length >= 2, `${a.heading} has no advice`);
  assert.equal(new Set(advice.map((a) => a.paragraphs[0])).size, advice.length, 'size pages repeat the same advice');

  /* The clip lengths we print are the ones the compressor applies */
  for (const t of VIDEO_SIZE_TARGETS) {
    for (const h of [1080, 720, 480] as const) {
      const sec = longestClipSec(t.bytes, h);
      assert.ok(videoHeightCap(videoBudgetBps(t.bytes, sec)) >= h, `${t.label} ${h}p at ${sec}s`);
      assert.ok(videoHeightCap(videoBudgetBps(t.bytes, sec + 1)) < h, `${t.label} ${h}p past ${sec}s`);
    }
  }

  console.log('nav-seo-links.test.ts: all checks passed');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
