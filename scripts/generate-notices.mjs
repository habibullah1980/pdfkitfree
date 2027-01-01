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
  'mediabunny',
  'gifenc',
  '@breezystack/lamejs',
  'pdfjs-dist',
  'tesseract.js',
  '@expo-google-fonts/noto-sans',
  '@expo-google-fonts/noto-serif',
  '@expo-google-fonts/noto-sans-mono',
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

// Files that are not npm packages but are shipped with the site.
out.push(
  '',
  '=== onnxruntime-web (MIT) and @pdf-lib/fontkit (MIT) ===',
  'onnxruntime-web: Copyright (c) Microsoft Corporation. @pdf-lib/fontkit: Copyright (c) Devon Govett and Andrew Dillon.',
  'Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:',
  'The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.',
  'THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.'
);
out.push(
  '',
  '=== omggif (MIT) ===',
  fs
    .readFileSync('node_modules/omggif/omggif.js', 'utf8')
    .split('\n')
    .slice(0, 21)
    .map((l) => l.replace(/^\/\/ ?/, ''))
    .join('\n')
    .trim()
);
out.push('', '=== U2-Net (u2netp), background removal model, https://github.com/xuebinqin/U-2-Net ===', fs.readFileSync('public/models/u2netp-LICENSE.txt', 'utf8').trim());

fs.writeFileSync('public/THIRD_PARTY_NOTICES.txt', out.join('\n') + '\n', 'utf8');
console.log(`Generated public/THIRD_PARTY_NOTICES.txt: ${runtimeLinux.length} Linux runtime packages, ${exceptions.length} exceptions.`);
