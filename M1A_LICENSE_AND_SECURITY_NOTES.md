# M1-A License, Dependency & Security Risk Notes

**Date:** 2026-12-18  
**Branch:** `feat/m1-multi-category-expansion`  
**Base Commit:** `1fdff7ad3cea18f422664e97a741d829e50b7725`

---

## 1. Reproducible License & Notice Generation

Run `node scripts/generate-notices.mjs` against the committed `package-lock.json` to regenerate `public/THIRD_PARTY_NOTICES.txt`. The generator:
- Reads production runtime entries from `package-lock.json` (`dev !== true`).
- Excludes non-Linux optional binaries (such as `@ffmpeg-installer/win32-x64`) that are not deployed to Vercel's Linux runtime.
- Includes verbatim upstream `LICENSE` and `NOTICE` files from `node_modules/` (no paraphrased license text).

### Standard Permissive Allowlist
`MIT`, `BSD-2-Clause`, `BSD-3-Clause`, `Apache-2.0`, `ISC`, `0BSD`, `CC0-1.0`, `Unlicense`.

### Dual-License Elections
- `dompurify@3.5.1` (`MPL-2.0 OR Apache-2.0`): PDFKitFree elects **`Apache-2.0`**.
- `jszip@3.10.2` (`MIT OR GPL-3.0-or-later`): PDFKitFree elects **`MIT`**.

---

## 2. Exception & Legal Review List (Non-Standard / Copyleft / Unclassified)

Automated `license-checker` completion does **not** constitute legal compliance. The following runtime packages require explicit tracking and legal review:

| Package | License Classification | Origin | Status / Review Note |
|---|---|---|---|
| `@breezystack/lamejs@1.2.7` | `LGPL-3.0` | Pre-existing (`master`) | Browser MP3 encoder; requires legal review of LGPL-3.0 relinking/object-file notice obligations |
| `heic-to@1.6.7` | `LGPL-3.0` | Pre-existing (`master`) | Browser HEIC converter (`libheif`); requires legal review of LGPL-3.0 notice obligations |
| `@ffmpeg-installer/ffmpeg@1.1.0` | `LGPL-2.1` | Pre-existing (`master`) | Binary installer package; requires legal review |
| `argparse@3.0.4` | `PSF-2.0` | Transitive via `js-yaml@5.6.0` (M1-A) | CLI-only dependency of `js-yaml`; excluded from browser bundle |
| `caniuse-lite@1.0.30001828` | `CC-BY-4.0` | Pre-existing (`browserslist` / `autoprefixer`) | Attribution retained in `public/THIRD_PARTY_NOTICES.txt` |
| `buffers@0.1.1` | `Custom: http://github.com/substack/node-bufferlist` | Transitive via `exceljs@4.4.0` → `unzipper` → `binary` | Unstructured custom license string; requires legal review |
| `@mixmark-io/domino@2.3.0` | `(BSD-2-Clause AND MIT)` | Transitive via `turndown@7.2.5` (M1-A) | Node-only DOM fallback; unused in browser |
| `pako@1.0.11` | `(MIT AND Zlib)` | Transitive via `jszip@3.10.2` | Permissive; notices retained |
| `readable-stream` / `string_decoder` / etc. | `MIT` / `ISC` | Transitive | Standard permissive |
| `@ffmpeg-installer/linux-x64` / `UNKNOWN` | `UNKNOWN` / `UNLICENSED` | Pre-existing or root package | Any `UNKNOWN` package must be reviewed before distribution |

---

## 3. ExcelJS (`exceljs@4.4.0`) Security Advisories & Accepted-Risk Decision

`npm audit` reports transitive advisories under `exceljs@4.4.0`:
- **`archiver`** (moderate: `archiver-utils`, `zip-stream`)
- **`zip-stream`** (moderate, via `archiver`)
- **`unzipper`** (high: `GHSA-2756-j7rr-9464` — Zip Slip arbitrary file write)
- **`uuid@8.3.2`** (deprecated `< 10` warning; transitive via `exceljs`)
- **`tar`** (critical/high path traversal & DoS advisories)
- **`glob`** (high: `GHSA-5j98-mcp5-4vw2` CLI command injection; moderate: `GHSA-3g3m-2fjr-6pw4`, `GHSA-c6wh-w8c3-cv3g`)
- **`fstream`** (deprecated)

### Mitigation & Accepted-Risk Decision
1. **Browser-Write-Only Scope:** `exceljs` is lazy-loaded (`dynamic import('exceljs')`) exclusively in the browser (`src/lib/pdf-export-formats.ts`) for **outbound `.xlsx` workbook generation** (`workbook.xlsx.writeBuffer()`).
2. **No Server Execution / No Archive Extraction:** `exceljs`, `unzipper`, `archiver`, `zip-stream`, `tar`, and `glob` never execute on the server, never extract untrusted `.zip`/`.xlsx` archives, and never write to any filesystem.
3. **Fallback & Recovery:** If `exceljs` fails in a constrained browser environment, `ConvertFromPdfTool.tsx` surfaces the error and instructs the user to switch to `.csv` export.
4. **Decision:** Accepted for M1-A under this strict client-side outbound-write-only scope; revisit for replacement with a minimal OOXML writer in M2+.
