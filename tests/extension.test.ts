import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TARGETS, buildFiles, buildManifest, buildMenuItems, buildSearchTools } from '../extension/build';
import { BUILT_IN_TOOLS } from '../extension/config';
import { getAvailableTools, searchTools } from '../src/lib/platform-tools';

/* Only the right-click permission, and no access to any site */
for (const target of TARGETS) {
  const manifest = buildManifest(target);
  assert.deepEqual(manifest.permissions, ['contextMenus'], `${target} asks for more than the right-click menu`);
  for (const key of ['host_permissions', 'optional_permissions', 'optional_host_permissions', 'content_scripts']) {
    assert.ok(!(key in manifest), `${target} manifest must not have ${key}`);
  }
  assert.ok(String(manifest.description).length <= 132, 'the Chrome store allows 132 characters');

  /* Every file the package refers to is in it */
  const files = buildFiles(target);
  const html = String(files.get('popup.html'));
  const appHtml = String(files.get('app.html'));
  const wanted = [
    ...Object.values(manifest.icons as Record<string, string>),
    ...Array.from((html + appHtml).matchAll(/(?:<script src|stylesheet" href)="([^"]+)"/g), (m) => m[1]),
    ...Array.from(String(files.get('base.css')).matchAll(/url\('([^']+)'\)/g), (m) => m[1]),
  ];
  for (const name of wanted) assert.ok(files.has(name), `${target} package misses ${name}`);

  /* The popup lists every tool once, plus the popular ones */
  const ids = Array.from(html.split('<h2>All ')[1].matchAll(/data-id="([^"]+)"/g), (m) => m[1]);
  assert.deepEqual([...ids].sort(), getAvailableTools().map((t) => t.id).sort());

  /* Every built-in tool link opens a tool the page knows */
  for (const { toolId, path: page } of BUILT_IN_TOOLS) {
    assert.ok(html.includes(`data-id="${toolId}"`) && html.includes(`href="${page}"`), `the popup misses ${toolId}`);
    assert.ok(new RegExp(`^ +${page.split('#')[1]}: \\{$`, 'm').test(String(files.get('app.js'))), `app.html has no tool for ${page}`);
  }

  /* No links carry tracking parameters, and nothing is fetched */
  const code = ['popup.html', 'popup.js', 'background.js', 'tools.js', 'app.html', 'app.js'].map((n) => String(files.get(n))).join('\n');
  assert.ok(!/utm_|fetch\(|XMLHttpRequest|sendBeacon/.test(code), `${target} package must not track or call the network`);
}

/* Right-click entries: unique ids, parents first, links only to our pages */
const items = buildMenuItems();
assert.equal(new Set(items.map((i) => i.id)).size, items.length);
items.forEach((item, index) => {
  if (!item.parentId) return;
  assert.ok(items.slice(0, index).some((i) => i.id === item.parentId), `${item.id} comes before its parent`);
  if (item.url!.startsWith('app.html#')) return;
  assert.equal(new URL(item.url!).origin, 'https://www.pdfkitfree.online');
});

/* The popup's search ranks exactly like the site's */
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(process.cwd(), 'extension', 'src', 'search.js'), 'utf8'), context);
const extensionSearch = context.searchTools as (tools: unknown[], query: string) => { id: string }[];
const words = getAvailableTools().flatMap((t) => [t.navLabel, t.navLabel.slice(0, 3), ...t.keywords]);
for (const query of Array.from(new Set([...words, 'pdf', 'compress  video', ' Word PDF ', 'zzzz', 'a']))) {
  assert.deepEqual(
    Array.from(extensionSearch(buildSearchTools(), query), (t) => t.id),
    searchTools(query).map((t) => t.id),
    `search differs from the site for "${query}"`
  );
}

console.log('extension.test.ts: all checks passed');
