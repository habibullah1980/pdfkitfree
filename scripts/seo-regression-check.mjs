import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = process.env.SEO_BASE_URL || 'http://127.0.0.1:3099';
const SNAPSHOT_PATH = path.resolve(process.cwd(), 'tests/fixtures/pre-m1-seo-snapshot.json');

const NOINDEX_HUBS = ['/document-tools', '/design-tools', '/audio-tools', '/email-tools'];
const INDEXABLE_NEW_HUBS = ['/video-tools', '/image-tools', '/developer-tools', '/data-tools', '/text-tools'];
const M1A_NEW_TOOLS = [
  '/json-toolkit',
  '/format-converter',
  '/code-formatter',
  '/diff-toolkit',
  '/jwt-decoder',
  '/uuid-generator',
  '/file-hash',
  '/cron-explainer',
  '/unit-converter',
  '/csv-toolkit',
  '/text-toolkit',
  '/markdown-toolkit',
  '/html-to-markdown',
  '/markdown-to-word',
  '/invoice-generator',
];

function decodeHtml(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .trim();
}

function extractMeta(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const descMatch =
    html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i) ||
    html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*name=["']description["'][^>]*>/i);
  const canonicalMatch =
    html.match(/<link[^>]*rel=["']canonical["'][^>]*href=["']([\s\S]*?)["'][^>]*>/i) ||
    html.match(/<link[^>]*href=["']([\s\S]*?)["'][^>]*rel=["']canonical["'][^>]*>/i);
  const robotsMatch =
    html.match(/<meta[^>]*name=["']robots["'][^>]*content=["']([\s\S]*?)["'][^>]*>/i) ||
    html.match(/<meta[^>]*content=["']([\s\S]*?)["'][^>]*name=["']robots["'][^>]*>/i);

  return {
    title: titleMatch ? decodeHtml(titleMatch[1]) : null,
    description: descMatch ? decodeHtml(descMatch[1]) : null,
    canonical: canonicalMatch ? canonicalMatch[1].trim() : null,
    robots: robotsMatch ? robotsMatch[1].trim().toLowerCase() : null,
  };
}

async function fetchPageMeta(routePath) {
  const res = await fetch(`${BASE_URL}${routePath}`, { redirect: 'manual' });
  if (res.status >= 300 && res.status < 400) {
    return {
      path: routePath,
      status: res.status,
      location: res.headers.get('location'),
      title: null,
      description: null,
      canonical: null,
      robots: null,
    };
  }
  const html = await res.text();
  return {
    path: routePath,
    status: res.status,
    location: null,
    ...extractMeta(html),
  };
}

async function fetchSitemapPaths() {
  const res = await fetch(`${BASE_URL}/sitemap.xml`);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${BASE_URL}/sitemap.xml: HTTP ${res.status}`);
  }
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([\s\S]*?)<\/loc>/g)].map((m) => {
    const url = new URL(m[1].trim());
    return url.pathname || '/';
  });
  return [...new Set(locs)];
}

async function capture() {
  const sitemapPaths = await fetchSitemapPaths();
  const allPaths = [...new Set([...sitemapPaths, '/tools/remove-pdf-pages'])];
  const entries = [];
  for (const p of allPaths) {
    entries.push(await fetchPageMeta(p));
  }
  fs.mkdirSync(path.dirname(SNAPSHOT_PATH), { recursive: true });
  fs.writeFileSync(
    SNAPSHOT_PATH,
    JSON.stringify(
      {
        capturedAt: new Date().toISOString(),
        baseUrl: BASE_URL,
        totalUrls: entries.length,
        entries,
      },
      null,
      2
    )
  );
  console.log(`Captured ${entries.length} URLs to ${SNAPSHOT_PATH}`);
}

async function verify() {
  if (!fs.existsSync(SNAPSHOT_PATH)) {
    throw new Error(`Baseline snapshot not found at ${SNAPSHOT_PATH}. Run with --capture first.`);
  }
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
  const failures = [];

  for (const expected of snapshot.entries) {
    const actual = await fetchPageMeta(expected.path);
    for (const key of ['status', 'location', 'title', 'description', 'canonical', 'robots']) {
      if (actual[key] !== expected[key]) {
        failures.push(`${expected.path} [${key}]: expected=${JSON.stringify(expected[key])} actual=${JSON.stringify(actual[key])}`);
      }
    }
  }

  const sitemapPaths = await fetchSitemapPaths();
  for (const hub of NOINDEX_HUBS) {
    if (sitemapPaths.includes(hub)) {
      failures.push(`Sitemap contains noindex hub: ${hub}`);
    }
    const meta = await fetchPageMeta(hub);
    if (meta.status !== 200 || !meta.robots?.includes('noindex')) {
      failures.push(`Noindex hub ${hub} invalid: status=${meta.status} robots=${meta.robots}`);
    }
  }

  for (const p of [...INDEXABLE_NEW_HUBS, ...M1A_NEW_TOOLS]) {
    if (!sitemapPaths.includes(p)) {
      failures.push(`Sitemap missing expected indexable M1-A route: ${p}`);
    }
    const meta = await fetchPageMeta(p);
    if (meta.status !== 200) {
      failures.push(`M1-A route ${p} returned HTTP ${meta.status}`);
    }
    if (meta.robots?.includes('noindex')) {
      failures.push(`M1-A route ${p} unexpectedly has noindex (${meta.robots})`);
    }
    const expectedCanonical = `https://www.pdfkitfree.online${p}`;
    if (meta.canonical !== expectedCanonical) {
      failures.push(`M1-A route ${p} canonical=${meta.canonical} expected=${expectedCanonical}`);
    }
  }

  for (const p of sitemapPaths) {
    const meta = await fetchPageMeta(p);
    if (meta.robots?.includes('noindex')) {
      failures.push(`Sitemap URL ${p} renders noindex (${meta.robots})`);
    }
  }

  if (failures.length > 0) {
    console.error(`SEO Regression Check FAILED (${failures.length} issues):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log(`SEO Regression Check PASSED: ${snapshot.entries.length} baseline URLs + ${INDEXABLE_NEW_HUBS.length} hubs + ${NOINDEX_HUBS.length} noindex hubs + ${M1A_NEW_TOOLS.length} M1-A tools verified.`);
}

const mode = process.argv[2];
if (mode === '--capture') {
  await capture();
} else if (mode === '--verify') {
  await verify();
} else {
  console.error('Usage: node scripts/seo-regression-check.mjs [--capture | --verify]');
  process.exit(1);
}
