import assert from 'node:assert/strict';
import { NAV_CATEGORIES } from '../src/lib/nav-categories';
import { getAvailableTools, getTotalToolCount, getToolsByGroup, searchTools } from '../src/lib/platform-tools';
import { getDirectoryQuickLinks, isDirectoryPopular, suggestForQuery } from '../src/lib/tool-directory';

/* Every counted tool appears once in the sections the page renders */
const rendered = NAV_CATEGORIES.flatMap((c) => getToolsByGroup(c.id).flatMap((g) => g.tools));
assert.equal(rendered.length, getTotalToolCount(), 'the sections must show exactly the counted tools');
assert.equal(new Set(rendered.map((t) => t.href)).size, rendered.length, 'a tool is shown twice');

/* Popular labels stay rare: at most one tool in ten per category */
for (const c of NAV_CATEGORIES) {
  const tools = rendered.filter((t) => t.category === c.id);
  const labelled = tools.filter(isDirectoryPopular);
  assert.ok(labelled.length <= Math.floor(tools.length / 10), `${c.id} has too many popular labels`);
}
assert.ok(rendered.some(isDirectoryPopular), 'the most popular tools must be labelled');

/* Quick links point at real tools, without repeats */
const quick = getDirectoryQuickLinks();
assert.equal(new Set(quick.map((t) => t.id)).size, 6);
for (const t of quick) assert.ok(getAvailableTools().includes(t));

/* Typo suggestions */
assert.equal(searchTools('comprss').length, 0);
const typo = suggestForQuery('comprss');
assert.equal(typo?.query, 'compress');
assert.equal(typo?.tools[0].id, 'compress-pdf');
assert.equal(suggestForQuery('mergee pdf')?.query, 'merge pdf', 'only the misspelt word is corrected');
assert.equal(suggestForQuery('zzzzqqqq'), null, 'nonsense gets no suggestion');
assert.equal(suggestForQuery('   '), null);

console.log('all-tools-directory.test.ts: all checks passed');
