import { degrees, PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { getStampPlacement, validatePdfFileSelection, type BatesPosition } from '@/lib/pdf-phase1';

export type PageNumberPosition = BatesPosition;
export type PageNumberFormat = 'page-n-of-total' | 'n-of-total' | 'page-n' | 'n' | 'dashes' | 'roman';

export interface PageNumberOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  /** The number printed on the first numbered page. */
  startNumber: number;
  /** Pages before this one (1-based) stay without a number, for example a cover. */
  firstPage: number;
  fontSize: number;
  /** Distance from the page edge in points. */
  margin: number;
}

export const MAX_START_NUMBER = 99999;
/** Roman numerals have no zero and get unreadable past this. */
export const MAX_ROMAN = 3999;

export function toRoman(n: number): string {
  const steps: [number, string][] = [
    [1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'],
    [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i'],
  ];
  let rest = n;
  let out = '';
  for (const [value, letters] of steps) {
    while (rest >= value) {
      out += letters;
      rest -= value;
    }
  }
  return out;
}

/** `last` is the number on the final page, so "3 of 12" always ends at "12 of 12". */
export function formatPageNumber(n: number, last: number, format: PageNumberFormat): string {
  switch (format) {
    case 'page-n-of-total':
      return `Page ${n} of ${last}`;
    case 'n-of-total':
      return `${n} of ${last}`;
    case 'page-n':
      return `Page ${n}`;
    case 'dashes':
      return `- ${n} -`;
    case 'roman':
      return toRoman(n);
    default:
      return String(n);
  }
}

/** A message for people when the settings cannot work, otherwise null. */
export function checkPageNumberOptions(opts: PageNumberOptions, pageCount: number): string | null {
  if (!Number.isInteger(opts.firstPage) || opts.firstPage < 1 || opts.firstPage > pageCount) {
    return `This PDF has pages 1 to ${pageCount}. Choose one of them as the first numbered page.`;
  }
  const min = opts.format === 'roman' ? 1 : 0;
  if (!Number.isInteger(opts.startNumber) || opts.startNumber < min || opts.startNumber > MAX_START_NUMBER) {
    return `The first number must be a whole number from ${min} to ${MAX_START_NUMBER}.`;
  }
  if (opts.format === 'roman' && lastPageNumber(opts, pageCount) > MAX_ROMAN) {
    return `Roman numerals only go up to ${MAX_ROMAN}. Choose another style.`;
  }
  return null;
}

export function lastPageNumber(opts: Pick<PageNumberOptions, 'startNumber' | 'firstPage'>, pageCount: number): number {
  return opts.startNumber + pageCount - opts.firstPage;
}

const ENCRYPTED = 'This PDF is password-protected. Remove the password with Unlock PDF first.';

/** Checks a chosen file and counts its pages. Errors carry a message for people. */
export async function readPdfPageCount(file: File): Promise<number> {
  const problem = validatePdfFileSelection(file);
  if (problem) throw new Error(problem);
  let doc: PDFDocument;
  try {
    doc = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true, updateMetadata: false });
  } catch {
    throw new Error('This PDF could not be opened. It may be damaged.');
  }
  if (doc.isEncrypted) throw new Error(ENCRYPTED);
  return doc.getPageCount();
}

export async function addPageNumbers(bytes: ArrayBuffer | Uint8Array, opts: PageNumberOptions): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false });
  if (doc.isEncrypted) throw new Error(ENCRYPTED);
  const pages = doc.getPages();
  const problem = checkPageNumberOptions(opts, pages.length);
  if (problem) throw new Error(problem);

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const last = lastPageNumber(opts, pages.length);
  pages.slice(opts.firstPage - 1).forEach((page, i) => {
    const text = formatPageNumber(opts.startNumber + i, last, opts.format);
    const width = font.widthOfTextAtSize(text, opts.fontSize);
    const { x, y, angle } = getStampPlacement(page, width, opts.fontSize, opts.position, opts.margin);
    page.drawText(text, { x, y, rotate: degrees(angle), size: opts.fontSize, font, color: rgb(0.2, 0.2, 0.2) });
  });
  return doc.save();
}
