import {
  PDFDocument,
  PDFName,
  PDFDict,
  PDFArray,
  PDFString,
  PDFHexString,
  PDFRawStream,
  StandardFonts,
  rgb,
  degrees,
  decodePDFRawStream,
  type PDFPage,
  type PDFEmbeddedPage,
} from 'pdf-lib';

/* ------------------------------------------------------------------ */
/* Shared Upload Validation (100 MB browser memory cap)               */
/* ------------------------------------------------------------------ */

export const MAX_CLIENT_PDF_BYTES = 100 * 1024 * 1024;

export function validatePdfFileSelection(
  file: { name: string; type: string; size: number },
  maxBytes = MAX_CLIENT_PDF_BYTES
): string | null {
  const isPdf = file.type.includes('pdf') || file.name.toLowerCase().endsWith('.pdf');
  if (!isPdf) {
    return 'Please upload a valid PDF file.';
  }
  if (file.size === 0) {
    return 'The selected PDF file is empty (0 bytes).';
  }
  if (file.size > maxBytes) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return `File size (${mb} MB) exceeds the ${limitMb} MB browser memory limit. Split large PDFs first to avoid tab crashes.`;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Group A: Metadata Editor, PDF Inspector, Grayscale helper          */
/* ------------------------------------------------------------------ */

export interface PdfMetadataFields {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string;
  modificationDate: string;
}

export async function readPdfMetadata(bytes: ArrayBuffer | Uint8Array): Promise<{
  pageCount: number;
  metadata: PdfMetadataFields;
}> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  const cDate = doc.getCreationDate();
  const mDate = doc.getModificationDate();
  return {
    pageCount: doc.getPageCount(),
    metadata: {
      title: doc.getTitle() ?? '',
      author: doc.getAuthor() ?? '',
      subject: doc.getSubject() ?? '',
      keywords: doc.getKeywords() ?? '',
      creator: doc.getCreator() ?? '',
      producer: doc.getProducer() ?? '',
      creationDate: cDate ? cDate.toISOString().slice(0, 16) : '',
      modificationDate: mDate ? mDate.toISOString().slice(0, 16) : '',
    },
  };
}

export async function updatePdfMetadata(
  bytes: ArrayBuffer | Uint8Array,
  fields: PdfMetadataFields
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  if (doc.isEncrypted) {
    throw new Error('This PDF is password-protected. Please unlock it first using Unlock PDF.');
  }
  const infoDict = (doc as unknown as { getInfoDict: () => PDFDict }).getInfoDict();
  if (fields.title) doc.setTitle(fields.title);
  else infoDict.delete(PDFName.of('Title'));

  if (fields.author) doc.setAuthor(fields.author);
  else infoDict.delete(PDFName.of('Author'));

  if (fields.subject) doc.setSubject(fields.subject);
  else infoDict.delete(PDFName.of('Subject'));

  const kw = fields.keywords
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  if (kw.length > 0) doc.setKeywords(kw);
  else infoDict.delete(PDFName.of('Keywords'));

  if (fields.creator) doc.setCreator(fields.creator);
  else infoDict.delete(PDFName.of('Creator'));

  if (fields.producer) doc.setProducer(fields.producer);
  else infoDict.delete(PDFName.of('Producer'));

  if (fields.creationDate) {
    const d = new Date(fields.creationDate);
    if (!Number.isNaN(d.getTime())) doc.setCreationDate(d);
  } else {
    infoDict.delete(PDFName.of('CreationDate'));
  }
  if (fields.modificationDate) {
    const d = new Date(fields.modificationDate);
    if (!Number.isNaN(d.getTime())) doc.setModificationDate(d);
  } else {
    infoDict.delete(PDFName.of('ModDate'));
  }
  return doc.save();
}

export interface PdfPageInspection {
  pageNumber: number;
  widthPt: number;
  heightPt: number;
  widthMm: number;
  heightMm: number;
  widthIn: number;
  heightIn: number;
  rotationDeg: number;
  orientation: 'portrait' | 'landscape' | 'square';
}

export interface PdfInspectionReport {
  fileSizeBytes: number;
  pdfVersion: string;
  pageCount: number;
  isEncrypted: boolean;
  indirectObjectCount: number;
  formFieldCount: number;
  embeddedFileCount: number;
  hasOutlines: boolean;
  fonts: string[];
  metadata: PdfMetadataFields;
  pages: PdfPageInspection[];
}

export async function inspectPdfDocument(
  bytes: ArrayBuffer | Uint8Array
): Promise<PdfInspectionReport> {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const headerSlice = new TextDecoder('latin1').decode(u8.subarray(0, 16));
  const versionMatch = headerSlice.match(/%PDF-(\d+\.\d+)/);
  const pdfVersion = versionMatch ? versionMatch[1] : 'Unknown';

  const doc = await PDFDocument.load(u8, { ignoreEncryption: true, updateMetadata: false });
  const cDate = doc.getCreationDate();
  const mDate = doc.getModificationDate();

  const pages: PdfPageInspection[] = doc.getPages().map((page, idx) => {
    const { width, height } = page.getSize();
    const rot = page.getRotation().angle;
    const orientation: PdfPageInspection['orientation'] =
      Math.abs(width - height) < 1 ? 'square' : width > height ? 'landscape' : 'portrait';
    return {
      pageNumber: idx + 1,
      widthPt: Math.round(width * 100) / 100,
      heightPt: Math.round(height * 100) / 100,
      widthMm: Math.round((width * 25.4) / 72 * 10) / 10,
      heightMm: Math.round((height * 25.4) / 72 * 10) / 10,
      widthIn: Math.round((width / 72) * 100) / 100,
      heightIn: Math.round((height / 72) * 100) / 100,
      rotationDeg: rot,
      orientation,
    };
  });

  let formFieldCount = 0;
  try {
    formFieldCount = doc.getForm().getFields().length;
  } catch {
    formFieldCount = 0;
  }

  let embeddedFileCount = 0;
  const fontNames = new Set<string>();
  const indirectObjects = doc.context.enumerateIndirectObjects();
  for (const [, obj] of indirectObjects) {
    if (obj instanceof PDFDict) {
      const type = obj.lookup(PDFName.of('Type'));
      if (type === PDFName.of('Font')) {
        const baseFont = obj.lookup(PDFName.of('BaseFont'));
        if (baseFont instanceof PDFName) {
          fontNames.add(baseFont.decodeText().replace(/^\//, ''));
        }
      }
      if (type === PDFName.of('Filespec')) {
        embeddedFileCount++;
      }
    }
  }

  const catalog = doc.catalog;
  const hasOutlines = Boolean(catalog.lookup(PDFName.of('Outlines')));

  return {
    fileSizeBytes: u8.byteLength,
    pdfVersion,
    pageCount: doc.getPageCount(),
    isEncrypted: doc.isEncrypted,
    indirectObjectCount: indirectObjects.length,
    formFieldCount,
    embeddedFileCount,
    hasOutlines,
    fonts: Array.from(fontNames).sort(),
    metadata: {
      title: doc.getTitle() ?? '',
      author: doc.getAuthor() ?? '',
      subject: doc.getSubject() ?? '',
      keywords: doc.getKeywords() ?? '',
      creator: doc.getCreator() ?? '',
      producer: doc.getProducer() ?? '',
      creationDate: cDate ? cDate.toISOString().slice(0, 16) : '',
      modificationDate: mDate ? mDate.toISOString().slice(0, 16) : '',
    },
    pages,
  };
}

/** Converts RGBA pixel buffer in-place using Rec. 709 luminance. */
export function toGrayscaleRgba(rgba: Uint8ClampedArray): Uint8ClampedArray {
  for (let i = 0; i < rgba.length; i += 4) {
    const lum = Math.round(0.2126 * rgba[i] + 0.7152 * rgba[i + 1] + 0.0722 * rgba[i + 2]);
    rgba[i] = lum;
    rgba[i + 1] = lum;
    rgba[i + 2] = lum;
  }
  return rgba;
}

/* ------------------------------------------------------------------ */
/* Group B: Resize PDF Pages & Remove Blank PDF Pages                 */
/* ------------------------------------------------------------------ */

export type PageFitMode = 'fit' | 'stretch';

/** Draws an embedded source page into a target rectangle while honoring source /Rotate (0/90/180/270). */
function drawEmbeddedPageInBox(
  outPage: PDFPage,
  embedded: PDFEmbeddedPage,
  srcPage: PDFPage,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  fitMode: PageFitMode = 'fit'
) {
  const { width: rawW, height: rawH } = srcPage.getSize();
  const rot = ((srcPage.getRotation().angle % 360) + 360) % 360;
  const swapped = rot === 90 || rot === 270;
  const visW = swapped ? rawH : rawW;
  const visH = swapped ? rawW : rawH;

  let drawVisW = boxW;
  let drawVisH = boxH;
  if (fitMode === 'fit') {
    const scale = Math.min(boxW / visW, boxH / visH);
    drawVisW = visW * scale;
    drawVisH = visH * scale;
  }

  const destX = boxX + (boxW - drawVisW) / 2;
  const destY = boxY + (boxH - drawVisH) / 2;
  const unrotW = swapped ? drawVisH : drawVisW;
  const unrotH = swapped ? drawVisW : drawVisH;

  let drawX = destX;
  let drawY = destY;
  if (rot === 90) {
    drawX = destX;
    drawY = destY + drawVisH;
  } else if (rot === 180) {
    drawX = destX + drawVisW;
    drawY = destY + drawVisH;
  } else if (rot === 270) {
    drawX = destX + drawVisW;
    drawY = destY;
  }

  outPage.drawPage(embedded, {
    x: drawX,
    y: drawY,
    width: unrotW,
    height: unrotH,
    rotate: degrees(rot === 90 ? 270 : rot === 270 ? 90 : rot),
  });
}

export async function resizePdfPages(
  bytes: ArrayBuffer | Uint8Array,
  targetWidthPt: number,
  targetHeightPt: number,
  fitMode: PageFitMode = 'fit'
): Promise<Uint8Array> {
  if (targetWidthPt <= 0 || targetHeightPt <= 0) {
    throw new Error('Target dimensions must be positive.');
  }
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  if (srcDoc.isEncrypted) {
    throw new Error('This PDF is password-protected. Please unlock it first using Unlock PDF.');
  }
  const outDoc = await PDFDocument.create();
  const srcPages = srcDoc.getPages();

  for (const srcPage of srcPages) {
    const outPage = outDoc.addPage([targetWidthPt, targetHeightPt]);
    if (!srcPage.node.Contents()) {
      continue;
    }
    const embedded = await outDoc.embedPage(srcPage);
    drawEmbeddedPageInBox(outPage, embedded, srcPage, 0, 0, targetWidthPt, targetHeightPt, fitMode);
  }

  return outDoc.save();
}

/** Returns the fraction of pixels in an RGBA buffer that are darker than whiteThreshold. */
export function computeNonWhiteRatio(rgba: Uint8ClampedArray, whiteThreshold = 248): number {
  const totalPixels = rgba.length / 4;
  if (totalPixels === 0) return 0;
  let nonWhite = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    if (rgba[i + 3] > 10 && (rgba[i] < whiteThreshold || rgba[i + 1] < whiteThreshold || rgba[i + 2] < whiteThreshold)) {
      nonWhite++;
    }
  }
  return nonWhite / totalPixels;
}

/** Removes 0-based page indices from a PDF and returns the remaining pages. */
export async function removePagesByIndices(
  bytes: ArrayBuffer | Uint8Array,
  indicesToRemove: number[]
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  if (srcDoc.isEncrypted) {
    throw new Error('This PDF is password-protected. Please unlock it first using Unlock PDF.');
  }
  const total = srcDoc.getPageCount();
  const removeSet = new Set(indicesToRemove);
  const keepIndices: number[] = [];
  for (let i = 0; i < total; i++) {
    if (!removeSet.has(i)) keepIndices.push(i);
  }
  if (keepIndices.length === 0) {
    throw new Error('Cannot remove all pages from the PDF.');
  }
  const outDoc = await PDFDocument.create();
  const copied = await outDoc.copyPages(srcDoc, keepIndices);
  for (const p of copied) outDoc.addPage(p);
  return outDoc.save();
}

/* ------------------------------------------------------------------ */
/* Group C: Bates Numbering, Booklet Maker, Attachment Extractor      */
/* ------------------------------------------------------------------ */

export type BatesPosition =
  | 'bottom-right'
  | 'bottom-center'
  | 'bottom-left'
  | 'top-right'
  | 'top-center'
  | 'top-left';

export interface BatesOptions {
  prefix: string;
  suffix: string;
  startNumber: number;
  digits: number;
  fontSize: number;
  position: BatesPosition;
  marginPt?: number;
  colorHex?: string;
}

export function formatBatesStamp(indexOffset: number, opts: BatesOptions): string {
  const num = Math.max(0, opts.startNumber + indexOffset);
  const padded = String(num).padStart(Math.max(1, Math.min(12, opts.digits)), '0');
  return `${opts.prefix}${padded}${opts.suffix}`;
}

export async function applyBatesNumbering(
  bytes: ArrayBuffer | Uint8Array,
  opts: BatesOptions
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  if (doc.isEncrypted) {
    throw new Error('This PDF is password-protected. Please unlock it first using Unlock PDF.');
  }
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();
  const margin = opts.marginPt ?? 24;
  const fontSize = Math.max(6, Math.min(36, opts.fontSize || 10));

  let r = 0.1;
  let g = 0.1;
  let b = 0.2;
  if (opts.colorHex && /^#[0-9a-fA-F]{6}$/.test(opts.colorHex)) {
    r = parseInt(opts.colorHex.slice(1, 3), 16) / 255;
    g = parseInt(opts.colorHex.slice(3, 5), 16) / 255;
    b = parseInt(opts.colorHex.slice(5, 7), 16) / 255;
  }

  pages.forEach((page, i) => {
    const text = formatBatesStamp(i, opts);
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);

    let x = width - margin - textWidth;
    if (opts.position.endsWith('left')) x = margin;
    else if (opts.position.endsWith('center')) x = (width - textWidth) / 2;

    const y = opts.position.startsWith('top') ? height - margin - fontSize : margin;

    page.drawText(text, {
      x: Math.max(4, x),
      y: Math.max(4, y),
      size: fontSize,
      font,
      color: rgb(r, g, b),
    });
  });

  return doc.save();
}

/** Computes 0-based page index pairs [left, right] for saddle-stitch 2-up booklet imposition. */
export function computeBookletPairs(pageCount: number): Array<[number | null, number | null]> {
  if (pageCount <= 0) return [];
  const padded = Math.ceil(pageCount / 4) * 4;
  const sheets = padded / 4;
  const pairs: Array<[number | null, number | null]> = [];
  for (let s = 0; s < sheets; s++) {
    const frontLeft = padded - 1 - 2 * s;
    const frontRight = 2 * s;
    const backLeft = 2 * s + 1;
    const backRight = padded - 2 - 2 * s;
    pairs.push([frontLeft < pageCount ? frontLeft : null, frontRight < pageCount ? frontRight : null]);
    pairs.push([backLeft < pageCount ? backLeft : null, backRight < pageCount ? backRight : null]);
  }
  return pairs;
}

export async function createBookletPdf(
  bytes: ArrayBuffer | Uint8Array,
  sheetWidthPt = 792,
  sheetHeightPt = 612
): Promise<Uint8Array> {
  const srcDoc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  if (srcDoc.isEncrypted) {
    throw new Error('This PDF is password-protected. Please unlock it first using Unlock PDF.');
  }
  const srcPages = srcDoc.getPages();
  const pairs = computeBookletPairs(srcPages.length);
  const outDoc = await PDFDocument.create();
  const halfW = sheetWidthPt / 2;

  const drawIntoHalf = async (
    outPage: ReturnType<PDFDocument['addPage']>,
    pageIndex: number | null,
    offsetX: number
  ) => {
    if (pageIndex === null) return;
    const srcPage = srcPages[pageIndex];
    if (!srcPage || !srcPage.node.Contents()) return;
    const embedded = await outDoc.embedPage(srcPage);
    drawEmbeddedPageInBox(outPage, embedded, srcPage, offsetX, 0, halfW, sheetHeightPt, 'fit');
  };

  for (const [leftIdx, rightIdx] of pairs) {
    const sheet = outDoc.addPage([sheetWidthPt, sheetHeightPt]);
    await drawIntoHalf(sheet, leftIdx, 0);
    await drawIntoHalf(sheet, rightIdx, halfW);
  }

  return outDoc.save();
}

export interface ExtractedPdfAttachment {
  name: string;
  description: string;
  sizeBytes: number;
  data: Uint8Array;
}

function decodePdfText(obj: unknown): string {
  if (obj instanceof PDFString || obj instanceof PDFHexString) {
    return obj.decodeText();
  }
  return '';
}

export function sanitizeAttachmentFilename(raw: string, fallback = 'attachment.bin'): string {
  const base = raw.split(/[\\/]/).pop() ?? '';
  const cleaned = base.replace(/\.\./g, '_').replace(/[\x00-\x1f<>:"|?*]/g, '_').trim();
  return cleaned || fallback;
}

function extractFilespec(
  filespec: PDFDict,
  fallbackName: string,
  out: ExtractedPdfAttachment[],
  seen: Set<string>
) {
  const uf = decodePdfText(filespec.lookup(PDFName.of('UF')));
  const f = decodePdfText(filespec.lookup(PDFName.of('F')));
  const name = sanitizeAttachmentFilename(uf || f || fallbackName);
  const desc = decodePdfText(filespec.lookup(PDFName.of('Desc')));

  const ef = filespec.lookup(PDFName.of('EF'));
  if (!(ef instanceof PDFDict)) return;
  const streamObj = ef.lookup(PDFName.of('UF')) ?? ef.lookup(PDFName.of('F'));
  if (!(streamObj instanceof PDFRawStream)) return;

  const decoded = decodePDFRawStream(streamObj).decode();
  const dedupeKey = `${name}::${decoded.byteLength}`;
  if (seen.has(dedupeKey)) return;
  seen.add(dedupeKey);

  out.push({
    name,
    description: desc,
    sizeBytes: decoded.byteLength,
    data: decoded,
  });
}

function walkNameTree(
  node: PDFDict,
  out: ExtractedPdfAttachment[],
  seen: Set<string>
) {
  const namesArr = node.lookup(PDFName.of('Names'));
  if (namesArr instanceof PDFArray) {
    for (let i = 0; i + 1 < namesArr.size(); i += 2) {
      const label = decodePdfText(namesArr.lookup(i));
      const val = namesArr.lookup(i + 1);
      if (val instanceof PDFDict) {
        extractFilespec(val, label || `attachment-${out.length + 1}.bin`, out, seen);
      }
    }
  }
  const kids = node.lookup(PDFName.of('Kids'));
  if (kids instanceof PDFArray) {
    for (let i = 0; i < kids.size(); i++) {
      const kid = kids.lookup(i);
      if (kid instanceof PDFDict) {
        walkNameTree(kid, out, seen);
      }
    }
  }
}

export async function extractPdfAttachments(
  bytes: ArrayBuffer | Uint8Array
): Promise<ExtractedPdfAttachment[]> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const results: ExtractedPdfAttachment[] = [];
  const seen = new Set<string>();

  // 1. Document-level /Names -> /EmbeddedFiles
  const namesDict = doc.catalog.lookup(PDFName.of('Names'));
  if (namesDict instanceof PDFDict) {
    const embeddedFiles = namesDict.lookup(PDFName.of('EmbeddedFiles'));
    if (embeddedFiles instanceof PDFDict) {
      walkNameTree(embeddedFiles, results, seen);
    }
  }

  // 2. Page-level /Annots -> /FileAttachment
  for (const page of doc.getPages()) {
    const annots = page.node.lookup(PDFName.of('Annots'));
    if (!(annots instanceof PDFArray)) continue;
    for (let i = 0; i < annots.size(); i++) {
      const annot = annots.lookup(i);
      if (!(annot instanceof PDFDict)) continue;
      if (annot.lookup(PDFName.of('Subtype')) !== PDFName.of('FileAttachment')) continue;
      const fs = annot.lookup(PDFName.of('FS'));
      if (fs instanceof PDFDict) {
        extractFilespec(fs, `attachment-${results.length + 1}.bin`, results, seen);
      }
    }
  }

  return results;
}
