import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getAllPlatformTools,
  getAvailableTools,
  getCategoryCount,
  getPopularTools,
  getSearchDefaults,
  getToolsByGroup,
  getTotalToolCount,
  searchTools,
  type NavCategoryId,
} from '../src/lib/platform-tools';
import { NAV_CATEGORIES, ESIGN_MENU, TOOL_CATEGORIES_NAV } from '../src/lib/nav-categories';
import { SHARE_PATH, isShareActive, isToolsActive } from '../src/components/nav/nav-active';
import { CATEGORY_HUBS } from '../src/lib/category-hubs';
import { TOOLS } from '../src/lib/tools';
import { hasToolIcon } from '../src/lib/tool-icons';

const ROOT = process.cwd();
const APP = path.join(ROOT, 'src', 'app');

/** True when a route (without query string) maps to a page.tsx, allowing one [param] segment. */
function routeHasPage(route: string): boolean {
  const parts = route.split('?')[0].split('/').filter(Boolean);
  const exact = path.join(APP, ...parts, 'page.tsx');
  if (fs.existsSync(exact)) return true;
  if (parts.length === 0) return false;
  const parent = path.join(APP, ...parts.slice(0, -1));
  if (!fs.existsSync(parent)) return false;
  return fs
    .readdirSync(parent)
    .some((d) => /^\[[^\]]+\]$/.test(d) && fs.existsSync(path.join(parent, d, 'page.tsx')));
}

function run() {
  const all = getAllPlatformTools();
  const available = getAvailableTools();

  // 1. Size and uniqueness
  assert.equal(available.length, 90, `Registry must have 90 tools (excluding requires-ai), found ${available.length}`);
  assert.equal(getTotalToolCount(), 90);
  for (const key of ['id', 'href', 'slug'] as const) {
    const values = all.map((t) => t[key]);
    const dupes = values.filter((v, i) => values.indexOf(v) !== i);
    assert.deepEqual(dupes, [], `Duplicate ${key}: ${dupes.join(', ')}`);
  }

  // 2. Category and group membership
  for (const t of all) {
    const cat = NAV_CATEGORIES.find((c) => c.id === t.category);
    assert.ok(cat, `${t.id} has unknown category ${t.category}`);
    assert.ok(cat.groups.includes(t.group), `${t.id} group "${t.group}" is not in ${cat.id} groups`);
  }

  // 3. Category counts
  const expected: Record<NavCategoryId, number> = { pdf: 47, video: 7, image: 13, developer: 10, text: 8, share: 1, esign: 4 };
  for (const [cat, count] of Object.entries(expected) as [NavCategoryId, number][]) {
    assert.equal(getCategoryCount(cat), count, `Category ${cat} should have ${count} tools`);
  }

  // 4. Routes exist
  const pdfSlugs = new Set(TOOLS.map((t) => t.slug));
  for (const t of all) {
    if (t.category === 'pdf' && t.availability !== 'requires-ai') {
      assert.ok(pdfSlugs.has(t.slug), `PDF slug ${t.slug} missing from TOOLS`);
      assert.equal(t.href, `/tools/${t.slug}`);
    } else {
      assert.ok(routeHasPage(t.href), `No page.tsx for ${t.href}`);
    }
  }

  // 5. Popular tools
  for (const cat of NAV_CATEGORIES) {
    const popular = getPopularTools(cat.id);
    assert.ok(popular.length <= 8, `${cat.id} has more than 8 popular tools`);
    for (let i = 1; i < popular.length; i++) {
      assert.ok((popular[i - 1].popularRank ?? 0) < (popular[i].popularRank ?? 0), `${cat.id} popular order broken`);
    }
    assert.ok(popular.every((t) => t.availability !== 'requires-ai'), 'requires-ai row leaked into popular tools');
  }
  assert.deepEqual(
    getPopularTools('pdf').map((t) => t.slug),
    ['merge-pdf', 'compress-pdf', 'pdf-to-word', 'split-pdf', 'add-text-pdf', 'jpg-to-pdf', 'word-to-pdf', 'protect-pdf']
  );
  assert.ok(!getPopularTools('pdf').some((t) => t.slug === 'sign-pdf'), 'Sign PDF must not be a PDF popular tool');
  assert.equal(getSearchDefaults().length, 11, 'Search defaults: top 2 of each category + Sign PDF');

  // 6. requires-ai rows only with aiEnabled
  assert.ok(!searchTools('ai').some((t) => t.availability === 'requires-ai'), 'AI row searchable without AI');
  assert.ok(searchTools('ai assistant', { aiEnabled: true }).some((t) => t.id === 'ai-assistant'), 'AI row missing with AI on');
  assert.ok(!getToolsByGroup('pdf').some((g) => g.tools.some((t) => t.id === 'ai-assistant')), 'AI row on the PDF hub');

  // 7. Search
  const firstFor = (q: string) => searchTools(q)[0]?.id;
  assert.equal(firstFor('merge'), 'merge-pdf');
  assert.equal(firstFor('compress'), 'compress-pdf');
  assert.equal(firstFor('json'), 'json-toolkit');
  assert.equal(firstFor('heic'), 'heic-to-jpg');
  assert.equal(firstFor('nda'), 'nda-esign');
  assert.equal(firstFor('shrink'), 'compress-pdf');
  assert.equal(firstFor('combine'), 'merge-pdf');
  assert.ok(searchTools('signature').some((t) => t.id === 'sign-pdf'));

  // 8. Labels
  for (const t of all) {
    assert.ok(t.navLabel.length <= 28, `navLabel too long: ${t.navLabel}`);
  }
  assert.equal(all.find((t) => t.slug === 'validate-signature')?.navLabel, 'Check PDF for signatures');

  // 9. Every tool has its own icon
  for (const t of all) {
    assert.ok(hasToolIcon(t.id), `No icon mapped for ${t.id}`);
  }

  // 10. Hubs: one per tool category, each tool on exactly one hub
  assert.deepEqual(
    CATEGORY_HUBS.map((h) => h.slug),
    ['tools', 'video-tools', 'image-tools', 'developer-tools', 'text-tools']
  );
  for (const hub of CATEGORY_HUBS) {
    assert.equal(hub.indexable, hub.toolCount >= 3);
    assert.ok(routeHasPage(`/${hub.slug}`), `Hub page missing: /${hub.slug}`);
  }
  for (const t of available.filter((x) => x.category !== 'esign' && x.category !== 'share')) {
    const hubs = CATEGORY_HUBS.filter((h) => getToolsByGroup(h.id).some((g) => g.tools.includes(t)));
    assert.equal(hubs.length, 1, `${t.id} appears on ${hubs.length} hubs`);
  }

  // File sharing: its own All Tools category and header link, not on a hub or in the Tools menu
  assert.deepEqual(getToolsByGroup('share').flatMap((g) => g.tools.map((t) => t.href)), [SHARE_PATH]);
  assert.ok(!TOOL_CATEGORIES_NAV.some((c) => c.id === 'share'));
  assert.ok(isShareActive(SHARE_PATH) && !isToolsActive(SHARE_PATH), 'only the File sharing link is active on its page');

  // 11. eSign menu
  assert.deepEqual(ESIGN_MENU.map((i) => i.href), ['/tools/sign-pdf', '/nda-esign?tab=generate', '/nda-templates', '/contract-templates', '/nda-generator']);

  console.log('navigation-registry.test.ts: all checks passed');
}

run();
