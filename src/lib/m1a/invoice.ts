import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { assertFileLimit, M1A_LIMITS } from './limits';

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoicePayload {
  invoiceNumber: string;
  issueDate: string;
  fromName: string;
  toName: string;
  currency: string;
  taxPercent: number;
  notes?: string;
  items: InvoiceLineItem[];
  logoBytes?: Uint8Array;
  logoType?: 'png' | 'jpg';
}

const WINANSI_EXTRA = new Set([
  0x20ac, // €
  0x201a, 0x0192, 0x201e, 0x2026, 0x2020, 0x2021, 0x02c6, 0x2030, 0x0160, 0x2039, 0x0152, 0x017d,
  0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x02dc, 0x2122, 0x0161, 0x203a, 0x0153,
  0x017e, 0x0178,
]);

export function sanitizeWinAnsi(text: string): { safe: string; hadUnsupported: boolean } {
  let hadUnsupported = false;
  const safe = Array.from(text)
    .map((ch) => {
      if (ch === '\n' || ch === '\r') return ch;
      const code = ch.charCodeAt(0);
      if ((code >= 0x20 && code <= 0x7e) || (code >= 0xa0 && code <= 0xff) || WINANSI_EXTRA.has(code)) {
        return ch;
      }
      hadUnsupported = true;
      return '?';
    })
    .join('');
  return { safe, hadUnsupported };
}

function wrapTextLines(text: string, maxChars: number): string[] {
  const out: string[] = [];
  for (const rawLine of text.split(/\r?\n/)) {
    if (!rawLine) {
      out.push('');
      continue;
    }
    const words = rawLine.split(/\s+/);
    let current = '';
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += ' ' + word;
      } else {
        out.push(current);
        current = word;
      }
      while (current.length > maxChars) {
        out.push(current.slice(0, maxChars));
        current = current.slice(maxChars);
      }
    }
    if (current) out.push(current);
  }
  return out.length > 0 ? out : [''];
}

export function validateInvoicePayload(payload: InvoicePayload): void {
  if (!payload.items || payload.items.length === 0) {
    throw new Error('At least one line item is required.');
  }
  if (!Number.isFinite(payload.taxPercent) || payload.taxPercent < 0 || payload.taxPercent > 100) {
    throw new Error('Tax percentage must be between 0 and 100.');
  }
  payload.items.forEach((item, idx) => {
    if (!Number.isFinite(item.quantity) || item.quantity < 0) {
      throw new Error(`Line item ${idx + 1} quantity must be a valid non-negative number.`);
    }
    if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
      throw new Error(`Line item ${idx + 1} unit price must be a valid non-negative number.`);
    }
  });
  if (payload.logoBytes) {
    assertFileLimit(payload.logoBytes.byteLength, M1A_LIMITS.INVOICE_LOGO_BYTES, 'Logo image');
  }
}

export async function generateInvoicePdfBytes(
  payload: InvoicePayload
): Promise<{ bytes: Uint8Array; hadUnsupportedChars: boolean; pageCount: number }> {
  validateInvoicePayload(payload);

  const doc = await PDFDocument.create();
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const MARGIN_BOTTOM = 72;
  let page: PDFPage = doc.addPage([PAGE_W, PAGE_H]);
  const font: PDFFont = await doc.embedFont(StandardFonts.Helvetica);
  const bold: PDFFont = await doc.embedFont(StandardFonts.HelveticaBold);
  let hadUnsupportedChars = false;

  const clean = (s: string) => {
    const res = sanitizeWinAnsi(s);
    if (res.hadUnsupported) hadUnsupportedChars = true;
    return res.safe;
  };

  if (payload.logoBytes && payload.logoType) {
    const img =
      payload.logoType === 'png'
        ? await doc.embedPng(payload.logoBytes)
        : await doc.embedJpg(payload.logoBytes);
    const scale = Math.min(110 / img.width, 48 / img.height, 1);
    const w = img.width * scale;
    const h = img.height * scale;
    page.drawImage(img, { x: PAGE_W - 50 - w, y: PAGE_H - 45 - h, width: w, height: h });
  }

  let y = 780;
  page.drawText('INVOICE', { x: 50, y, size: 22, font: bold, color: rgb(0.29, 0.25, 0.89) });
  y -= 24;
  page.drawText(clean(`Invoice #: ${payload.invoiceNumber}`), { x: 50, y, size: 11, font: bold });
  page.drawText(clean(`Date: ${payload.issueDate}`), { x: 250, y, size: 10, font });

  y -= 24;
  for (const line of wrapTextLines(clean(`From: ${payload.fromName}`), 75)) {
    page.drawText(line, { x: 50, y, size: 10, font: bold });
    y -= 14;
  }
  for (const line of wrapTextLines(clean(`Bill To: ${payload.toName}`), 75)) {
    page.drawText(line, { x: 50, y, size: 10, font });
    y -= 14;
  }

  const drawRight = (targetPage: PDFPage, text: string, rightX: number, yPos: number, size: number, f: PDFFont) => {
    const w = f.widthOfTextAtSize(text, size);
    targetPage.drawText(text, { x: Math.max(300, rightX - w), y: yPos, size, font: f });
  };

  const fmtMoney = (n: number) =>
    new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);

  const drawTableHeader = (targetPage: PDFPage, startY: number) => {
    targetPage.drawText('Description', { x: 50, y: startY, size: 10, font: bold });
    drawRight(targetPage, 'Qty', 370, startY, 10, bold);
    drawRight(targetPage, 'Unit Price', 455, startY, 10, bold);
    drawRight(targetPage, 'Total', 545, startY, 10, bold);
    return startY - 16;
  };

  y -= 18;
  y = drawTableHeader(page, y);

  let subtotal = 0;
  for (const item of payload.items) {
    const lineTotal = item.quantity * item.unitPrice;
    subtotal += lineTotal;
    const descLines = wrapTextLines(clean(item.description), 44);
    const neededHeight = descLines.length * 14 + 6;
    if (y - neededHeight < MARGIN_BOTTOM) {
      page = doc.addPage([PAGE_W, PAGE_H]);
      y = drawTableHeader(page, 780);
    }
    descLines.forEach((line, idx) => {
      page.drawText(line, { x: 50, y: y - idx * 14, size: 10, font });
    });
    drawRight(page, String(item.quantity), 370, y, 10, font);
    drawRight(page, clean(`${payload.currency} ${fmtMoney(item.unitPrice)}`), 455, y, 10, font);
    drawRight(page, clean(`${payload.currency} ${fmtMoney(lineTotal)}`), 545, y, 10, font);
    y -= neededHeight;
  }

  if (y < MARGIN_BOTTOM + 70) {
    page = doc.addPage([PAGE_W, PAGE_H]);
    y = 780;
  }

  const tax = subtotal * (payload.taxPercent / 100);
  const total = subtotal + tax;
  y -= 12;
  drawRight(page, clean(`Subtotal: ${payload.currency} ${fmtMoney(subtotal)}`), 545, y, 10, font);
  y -= 16;
  drawRight(page, clean(`Tax (${payload.taxPercent}%): ${payload.currency} ${fmtMoney(tax)}`), 545, y, 10, font);
  y -= 18;
  drawRight(page, clean(`Total: ${payload.currency} ${fmtMoney(total)}`), 545, y, 12, bold);

  if (payload.notes) {
    y -= 28;
    for (const noteLine of wrapTextLines(clean(`Notes: ${payload.notes}`), 85)) {
      if (y < MARGIN_BOTTOM) {
        page = doc.addPage([PAGE_W, PAGE_H]);
        y = 780;
      }
      page.drawText(noteLine, { x: 50, y, size: 9, font });
      y -= 13;
    }
  }

  const bytes = await doc.save();
  return { bytes: new Uint8Array(bytes), hadUnsupportedChars, pageCount: doc.getPageCount() };
}
