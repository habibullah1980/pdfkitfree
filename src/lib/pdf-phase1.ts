import {
  PDFDocument,
  PDFName,
  PDFDict,
  PDFArray,
  PDFString,
  PDFHexString,
  PDFRawStream,
  PDFRef,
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

const METADATA_INFO_KEYS: Record<keyof PdfMetadataFields, string> = {
  title: 'Title',
  author: 'Author',
  subject: 'Subject',
  keywords: 'Keywords',
  creator: 'Creator',
  producer: 'Producer',
  creationDate: 'CreationDate',
  modificationDate: 'ModDate',
};

function readMetadataFields(doc: PDFDocument): PdfMetadataFields {
  const cDate = doc.getCreationDate();
  const mDate = doc.getModificationDate();
  return {
    title: doc.getTitle() ?? '',
    author: doc.getAuthor() ?? '',
    subject: doc.getSubject() ?? '',
    keywords: doc.getKeywords() ?? '',
    creator: doc.getCreator() ?? '',
    producer: doc.getProducer() ?? '',
    creationDate: cDate ? cDate.toISOString().slice(0, 16) : '',
    modificationDate: mDate ? mDate.toISOString().slice(0, 16) : '',
  };
}

export async function readPdfMetadata(bytes: ArrayBuffer | Uint8Array): Promise<{
  pageCount: number;
  metadata: PdfMetadataFields;
}> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  return { pageCount: doc.getPageCount(), metadata: readMetadataFields(doc) };
}

/** Removes every XMP block (document, pages, images) and the stream it points to. */
function removeAllXmp(doc: PDFDocument) {
  const key = PDFName.of('Metadata');
  for (const [, obj] of doc.context.enumerateIndirectObjects()) {
    const dict = obj instanceof PDFDict ? obj : obj instanceof PDFRawStream ? obj.dict : null;
    const target = dict?.get(key);
    if (!dict || !target) continue;
    dict.delete(key);
    if (target instanceof PDFRef) doc.context.delete(target);
  }
}

/**
 * Writes only the fields that differ from the file, so untouched values stay exactly as they were.
 * With `stripAll`, first removes every document property, custom ones and XMP included.
 */
export async function updatePdfMetadata(
  bytes: ArrayBuffer | Uint8Array,
  fields: PdfMetadataFields,
  { stripAll = false }: { stripAll?: boolean } = {}
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  if (doc.isEncrypted) {
    throw new Error('This PDF is password-protected. Please unlock it first using Unlock PDF.');
  }
  const infoDict = (doc as unknown as { getInfoDict: () => PDFDict }).getInfoDict();
  if (stripAll) {
    for (const key of infoDict.keys()) infoDict.delete(key);
    removeAllXmp(doc);
  }

  const current = readMetadataFields(doc);
  const changed = (Object.keys(METADATA_INFO_KEYS) as Array<keyof PdfMetadataFields>).filter(
    (field) => fields[field] !== current[field]
  );
  for (const field of changed) {
    const key = PDFName.of(METADATA_INFO_KEYS[field]);
    const value = fields[field];
    if (!value) {
      infoDict.delete(key);
    } else if (field === 'creationDate' || field === 'modificationDate') {
      // The form shows UTC. Without the Z, the browser would read the value as local time.
      const date = new Date(`${value}Z`);
      if (!Number.isNaN(date.getTime())) infoDict.set(key, PDFString.fromDate(date));
    } else {
      infoDict.set(key, PDFHexString.fromText(value));
    }
  }
  // Many readers prefer XMP over these fields, so an old XMP block would hide the edits.
  if (changed.length > 0) {
    const xmp = doc.catalog.get(PDFName.of('Metadata'));
    doc.catalog.delete(PDFName.of('Metadata'));
    if (xmp instanceof PDFRef) doc.context.delete(xmp);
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

/**
 * Where to draw a one-line stamp so that it reads upright in the chosen corner of the page
 * as people see it: inside the crop box, and following the page rotation.
 */
export function getStampPlacement(
  page: PDFPage,
  textWidth: number,
  fontSize: number,
  position: BatesPosition,
  margin: number
): { x: number; y: number; angle: number } {
  const media = page.getMediaBox();
  const crop = page.getCropBox();
  const left = Math.max(media.x, crop.x);
  const bottom = Math.max(media.y, crop.y);
  const boxW = Math.min(media.x + media.width, crop.x + crop.width) - left;
  const boxH = Math.min(media.y + media.height, crop.y + crop.height) - bottom;
  const angle = ((page.getRotation().angle % 360) + 360) % 360;
  const sideways = angle === 90 || angle === 270;
  const viewW = sideways ? boxH : boxW;
  const viewH = sideways ? boxW : boxH;

  // Position on the page as displayed, from its lower-left corner.
  let vx = viewW - margin - textWidth;
  if (position.endsWith('left')) vx = margin;
  else if (position.endsWith('center')) vx = (viewW - textWidth) / 2;
  vx = Math.max(4, vx);
  const vy = Math.max(4, position.startsWith('top') ? viewH - margin - fontSize : margin);

  // Back to the unrotated page coordinates that PDF drawing uses.
  if (angle === 90) return { x: left + boxW - vy, y: bottom + vx, angle };
  if (angle === 180) return { x: left + boxW - vx, y: bottom + boxH - vy, angle };
  if (angle === 270) return { x: left + vy, y: bottom + boxH - vx, angle };
  return { x: left + vx, y: bottom + vy, angle };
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
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    const { x, y, angle } = getStampPlacement(page, textWidth, fontSize, opts.position, margin);

    page.drawText(text, {
      x,
      y,
      rotate: degrees(angle),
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
  out: ExtractedPdfAttachment[]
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
  // The same file can be listed twice, but files that only share a name and size are different.
  const isSameFile = (a: ExtractedPdfAttachment) =>
    a.name === name && a.sizeBytes === decoded.byteLength && a.data.every((byte, i) => byte === decoded[i]);
  if (out.some(isSameFile)) return;

  out.push({
    name,
    description: desc,
    sizeBytes: decoded.byteLength,
    data: decoded,
  });
}

function walkNameTree(
  node: PDFDict,
  out: ExtractedPdfAttachment[]
) {
  const namesArr = node.lookup(PDFName.of('Names'));
  if (namesArr instanceof PDFArray) {
    for (let i = 0; i + 1 < namesArr.size(); i += 2) {
      const label = decodePdfText(namesArr.lookup(i));
      const val = namesArr.lookup(i + 1);
      if (val instanceof PDFDict) {
        extractFilespec(val, label || `attachment-${out.length + 1}.bin`, out);
      }
    }
  }
  const kids = node.lookup(PDFName.of('Kids'));
  if (kids instanceof PDFArray) {
    for (let i = 0; i < kids.size(); i++) {
      const kid = kids.lookup(i);
      if (kid instanceof PDFDict) {
        walkNameTree(kid, out);
      }
    }
  }
}

/** Renames repeats to "name (2).ext", so that no file replaces another when saved or zipped. */
function numberRepeatedNames(files: ExtractedPdfAttachment[]) {
  const used = new Set<string>();
  for (const file of files) {
    const [, stem, ext] = file.name.match(/^(.+?)(\.[^.]*)?$/) ?? ['', file.name, ''];
    let name = file.name;
    for (let n = 2; used.has(name.toLowerCase()); n++) name = `${stem} (${n})${ext ?? ''}`;
    used.add(name.toLowerCase());
    file.name = name;
  }
}

export async function extractPdfAttachments(
  bytes: ArrayBuffer | Uint8Array
): Promise<ExtractedPdfAttachment[]> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
  const results: ExtractedPdfAttachment[] = [];

  // 1. Document-level /Names -> /EmbeddedFiles
  const namesDict = doc.catalog.lookup(PDFName.of('Names'));
  if (namesDict instanceof PDFDict) {
    const embeddedFiles = namesDict.lookup(PDFName.of('EmbeddedFiles'));
    if (embeddedFiles instanceof PDFDict) {
      walkNameTree(embeddedFiles, results);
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
        extractFilespec(fs, `attachment-${results.length + 1}.bin`, results);
      }
    }
  }

  numberRepeatedNames(results);
  return results;
}
