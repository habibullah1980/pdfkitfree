import fs from 'node:fs';
import path from 'node:path';

const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'));
const packages = lock.packages || {};

const runtimeLinux = [];
const exceptions = [];

for (const [pkgPath, meta] of Object.entries(packages)) {
  if (!pkgPath || pkgPath === '') continue;
  if (meta.dev) continue; // production runtime only
  const osList = meta.os;
  if (Array.isArray(osList) && !osList.includes('linux')) {
    continue; // exclude Windows/macOS-only optional binaries not deployed to Vercel Linux
  }
  const name = pkgPath.replace(/^node_modules\//, '').replace(/.*node_modules\//, '');
  let license = meta.license || 'UNKNOWN';
  const pkgJsonPath = path.join(pkgPath, 'package.json');
  let author = '';
  let repo = '';
  if (fs.existsSync(pkgJsonPath)) {
    try {
      const pj = JSON.parse(fs.readFileSync(pkgJsonPath, 'utf8'));
      if (!meta.license && pj.license) {
        license = typeof pj.license === 'string' ? pj.license : JSON.stringify(pj.license);
      }
      if (typeof pj.author === 'string') author = pj.author;
      else if (pj.author?.name) author = pj.author.name;
      if (typeof pj.repository === 'string') repo = pj.repository;
      else if (pj.repository?.url) repo = pj.repository.url;
    } catch {
      // ignore
    }
  }
  const entry = { pkgPath, name, version: meta.version || '', license, author, repo };
  runtimeLinux.push(entry);

  if (/LGPL|GPL|MPL|PSF|CC-BY|Custom|UNKNOWN|UNLICENSED|Python/i.test(String(license))) {
    exceptions.push(entry);
  }
}

runtimeLinux.sort((a, b) => a.name.localeCompare(b.name) || a.version.localeCompare(b.version));

const DIRECT_NOTICE_PKGS = [
  'cron-parser',
  'cronstrue',
  'diff',
  'docx',
  'dompurify',
  'exceljs',
  'fast-xml-parser',
  'hash-wasm',
  'js-yaml',
  'marked',
  'papaparse',
  'prettier',
  'turndown',
  'turndown-plugin-gfm',
  'jszip',
  'pdf-lib',
  'pdfjs-dist',
  'tesseract.js',
];

function findLicenseAndNoticeFiles(pkgDir) {
  if (!fs.existsSync(pkgDir)) return [];
  const files = fs.readdirSync(pkgDir);
  return files
    .filter((f) => /^(LICENSE|LICENCE|NOTICE|COPYING)/i.test(f))
    .map((f) => ({ file: f, content: fs.readFileSync(path.join(pkgDir, f), 'utf8').trim() }));
}

const out = [
  'PDFKitFree — Third-Party Production Runtime Software Notices',
  '===========================================================',
  '',
  'Generated deterministically from package-lock.json (production runtime packages',
  'targeting Linux/Vercel; Windows-only optional binaries excluded).',
  '',
  '1. Dual-License Elections',
  '-------------------------',
  '- dompurify@3.5.1 (MPL-2.0 OR Apache-2.0): PDFKitFree elects Apache-2.0.',
  '- jszip@3.10.2 (MIT OR GPL-3.0-or-later): PDFKitFree elects MIT.',
  '',
  '2. Exception & Legal Review List (Non-Standard / Copyleft / Unclassified)',
  '-------------------------------------------------------------------------',
];

for (const ex of exceptions) {
  out.push(`- ${ex.name}@${ex.version} — License: ${ex.license} (Review required / pre-existing or elected)`);
}

out.push(
  '',
  `3. Complete Production Runtime Dependency Inventory (${runtimeLinux.length} packages)`,
  '------------------------------------------------------------------------'
);

for (const item of runtimeLinux) {
  const parts = [`- ${item.name}@${item.version} — License: ${item.license}`];
  if (item.author) parts.push(`Author: ${item.author}`);
  if (item.repo) parts.push(`Source: ${item.repo}`);
  out.push(parts.join(' | '));
}

out.push(
  '',
  '4. Verbatim Upstream License Texts & NOTICE Files',
  '-------------------------------------------------'
);

for (const pkg of DIRECT_NOTICE_PKGS) {
  const dir = path.join('node_modules', pkg);
  const files = findLicenseAndNoticeFiles(dir);
  if (files.length === 0) continue;
  out.push('', `=== ${pkg} ===`);
  for (const f of files) {
    out.push(`--- ${pkg}/${f.file} ---`, f.content);
  }
}

fs.writeFileSync('public/THIRD_PARTY_NOTICES.txt', out.join('\n') + '\n', 'utf8');
console.log(`Generated public/THIRD_PARTY_NOTICES.txt: ${runtimeLinux.length} Linux runtime packages, ${exceptions.length} exceptions.`);
