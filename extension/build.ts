/**
 * Builds the browser extension for Chrome/Edge and Firefox: npm run build:extension
 * Tools, labels, icons and colours come from the site's own registry, so a rebuild picks up new tools.
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildSync } from 'esbuild';
import JSZip from 'jszip';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ArrowDown, ArrowUp, ChevronDown, Moon, Search, Sun, Upload, X, type LucideIcon } from 'lucide-react';
import { LogoMark } from '../src/components/brand/Logo';
import { NAV_CATEGORIES } from '../src/lib/nav-categories';
import { getAvailableTools, getToolById, getToolsByCategory, type PlatformToolDefinition } from '../src/lib/platform-tools';
import { getToolIconConfig } from '../src/lib/tool-icons';
import { BUILT_IN_TOOLS, MENU_SECTIONS, POPULAR_TOOL_IDS, SITE_URL } from './config';

const ROOT = __dirname;
const SRC = path.join(ROOT, 'src');

/** Tie-break order of searchTools() on the site. */
const SEARCH_CATEGORY_ORDER = ['pdf', 'video', 'image', 'developer', 'text', 'share', 'esign'];

export const TARGETS = ['chrome', 'firefox'] as const;
export type Target = (typeof TARGETS)[number];

function tool(id: string): PlatformToolDefinition {
  const found = getToolById(id);
  if (!found || !getAvailableTools().includes(found)) throw new Error(`The extension lists an unknown tool: ${id}`);
  return found;
}

export interface MenuItem {
  id: string;
  title: string;
  contexts: string[];
  parentId?: string;
  targetUrlPatterns?: string[];
  documentUrlPatterns?: string[];
  /** A page of the site, or a page of the extension. Opened on click; not passed to contextMenus.create. */
  url?: string;
}

/** Right-click entries, parents before their children. */
export function buildMenuItems(): MenuItem[] {
  return MENU_SECTIONS.flatMap((section) =>
    section.rules.flatMap(({ key, ...rule }) => {
      const parentId = `${section.id}-${key}`;
      const child = (id: string, title: string, url: string): MenuItem => ({ id: `${parentId}:${id}`, parentId, title, ...rule, url });
      return [
        { id: parentId, title: section.title, ...rule },
        ...section.toolIds.map(tool).map((t) => {
          const builtIn = BUILT_IN_TOOLS.find((b) => b.toolId === t.id);
          return builtIn ? child(t.id, builtIn.label, builtIn.path) : child(t.id, t.navLabel, SITE_URL + t.href);
        }),
        child('all', section.more.title, SITE_URL + section.more.path),
      ];
    })
  );
}

/** Search data for the popup, in registry order. */
export function buildSearchTools() {
  return getAvailableTools().map((t) => ({
    id: t.id,
    label: t.navLabel,
    title: t.title,
    text: t.shortDescription,
    keywords: t.keywords,
    category: SEARCH_CATEGORY_ORDER.indexOf(t.category),
    popularRank: t.popularRank,
  }));
}

export function buildManifest(target: Target): Record<string, unknown> {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
  if (target === 'chrome') {
    return { ...manifest, minimum_chrome_version: '111', background: { service_worker: 'background.js' } };
  }
  return {
    ...manifest,
    background: { scripts: ['background.js'] },
    browser_specific_settings: {
      gecko: {
        id: 'extension@pdfkitfree.online',
        strict_min_version: '142.0',
        data_collection_permissions: { required: ['none'] },
      },
    },
  };
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const icon = (Icon: LucideIcon, size: number, className?: string) =>
  renderToStaticMarkup(createElement(Icon, { size, className, 'aria-hidden': true }));

function toolLink(t: PlatformToolDefinition, label = t.navLabel, href = SITE_URL + t.href, hint = t.shortDescription): string {
  return (
    `<li><a class="tool" data-id="${t.id}" data-cat="${t.category}" href="${escapeHtml(href)}" title="${escapeHtml(hint)}">` +
    `<i>${icon(getToolIconConfig(t.id).icon, 17)}</i>${escapeHtml(label)}</a></li>`
  );
}

function fillTemplate(name: string, values: Record<string, string>): string {
  return fs.readFileSync(path.join(SRC, name), 'utf8').replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
    if (!(key in values)) throw new Error(`${name} uses an unknown value: ${key}`);
    return values[key];
  });
}

const SHARED_VALUES: Record<string, string> = {
  SITE_URL,
  LOGO: renderToStaticMarkup(createElement(LogoMark, { size: 26 })),
  MOON: icon(Moon, 19, 'moon'),
  SUN: icon(Sun, 19, 'sun'),
};

function buildPopupHtml(): string {
  const groups = NAV_CATEGORIES.map((c) => {
    const tools = getToolsByCategory(c.id);
    return `<details class="group"><summary>${escapeHtml(c.label)}<span>${tools.length}</span>${icon(ChevronDown, 16)}</summary><ul>${tools.map((t) => toolLink(t)).join('')}</ul></details>`;
  });
  return fillTemplate('popup.html', {
    ...SHARED_VALUES,
    SEARCH: icon(Search, 18),
    COUNT: String(getAvailableTools().length),
    BUILT_IN: BUILT_IN_TOOLS.map((b) => toolLink(tool(b.toolId), b.label, b.path, `${b.label}, without leaving the extension`)).join(''),
    POPULAR: POPULAR_TOOL_IDS.map((id) => toolLink(tool(id))).join(''),
    GROUPS: groups.join('\n        '),
  });
}

function buildAppHtml(): string {
  const tabs = BUILT_IN_TOOLS.map(
    (b) => `<a data-cat="${tool(b.toolId).category}" href="${b.path.replace('app.html', '')}"><i>${icon(getToolIconConfig(b.toolId).icon, 17)}</i>${b.label}</a>`
  );
  return fillTemplate('app.html', {
    ...SHARED_VALUES,
    TABS: tabs.join(''),
    UPLOAD: icon(Upload, 26),
    UP: icon(ArrowUp, 17),
    DOWN: icon(ArrowDown, 17),
    REMOVE: icon(X, 17),
  });
}

/** The tools page script, with the site's own PDF and image code. Kept readable for the store reviewers. */
function buildAppScript(): string {
  const result = buildSync({
    entryPoints: [path.join(ROOT, 'app', 'app.ts')],
    bundle: true,
    write: false,
    format: 'iife',
    target: ['chrome111', 'firefox142'],
    tsconfig: path.join(ROOT, '..', 'tsconfig.json'),
    // The HEIC decoder is 3 MB and this page takes no HEIC, so leave it out.
    alias: { 'heic-to/next': path.join(ROOT, 'app', 'no-heic.ts') },
    legalComments: 'inline',
  });
  return result.outputFiles[0].text;
}

/** Icon tile colours per category, read from the site's badge classes. */
function buildCategoryCss(): string {
  return NAV_CATEGORIES.map((c) => {
    const [, tint, ink, darkInk] = c.badgeClass.match(/^bg-\[(#\w+)\] text-\[(#\w+)\].* dark:text-\[(#\w+)\]$/) ?? [];
    if (!darkInk) throw new Error(`Cannot read the badge colours of ${c.id}`);
    return (
      `[data-cat='${c.id}'] { --tint: ${tint}; --ink: ${ink}; }\n` +
      `[data-theme='dark'] [data-cat='${c.id}'] { --tint: rgba(255, 255, 255, 0.1); --ink: ${darkInk}; }\n`
    );
  }).join('');
}

/** Every file of one build, by its path in the package. */
export function buildFiles(target: Target): Map<string, string | Buffer> {
  const read = (name: string) => fs.readFileSync(path.join(SRC, name), 'utf8');
  const files = new Map<string, string | Buffer>([
    ['manifest.json', JSON.stringify(buildManifest(target), null, 2) + '\n'],
    ['background.js', `const MENU_ITEMS = ${JSON.stringify(buildMenuItems(), null, 2)};\n\n${read('background.js')}`],
    ['popup.html', buildPopupHtml()],
    ['app.html', buildAppHtml()],
    ['app.js', buildAppScript()],
    ['app.css', read('app.css')],
    ['base.css', `${read('base.css')}\n${buildCategoryCss()}`],
    ['popup.css', read('popup.css')],
    ['tools.js', `const TOOLS = ${JSON.stringify(buildSearchTools(), null, 1)};\n`],
    ...['theme.js', 'theme-button.js', 'search.js', 'popup.js'].map((name): [string, string] => [name, read(name)]),
  ]);
  for (const dir of ['icons', 'fonts']) {
    for (const name of fs.readdirSync(path.join(SRC, dir)).sort()) files.set(`${dir}/${name}`, fs.readFileSync(path.join(SRC, dir, name)));
  }
  return files;
}

async function main() {
  const dist = path.join(ROOT, 'dist');
  fs.rmSync(dist, { recursive: true, force: true });
  for (const target of TARGETS) {
    const zip = new JSZip();
    const files = buildFiles(target);
    for (const [name, content] of Array.from(files)) {
      const file = path.join(dist, target, name);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, content);
      // A fixed date keeps the zip identical between builds of the same code.
      zip.file(name, content, { date: new Date('2027-01-01T00:00:00Z'), createFolders: false });
    }
    const zipName = `pdfkitfree-${target}-${buildManifest(target).version}.zip`;
    fs.writeFileSync(path.join(dist, zipName), await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
    console.log(`${target}: ${files.size} files, extension/dist/${zipName}`);
  }
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
