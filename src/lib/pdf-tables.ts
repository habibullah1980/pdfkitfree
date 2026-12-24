import { groupTextRows, type PositionedText, type TextCell } from '@/lib/pdf-export-formats';

/* ------------------------------------------------------------------ */
/* Columns                                                             */
/* ------------------------------------------------------------------ */

interface Band {
  x0: number;
  x1: number;
}

const overlap = (a: Band, b: Band) => Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);

/** Finds the columns of one table from the horizontal extents of its cells. */
function findColumns(rows: TextCell[][]): Band[] {
  const bands: Band[] = [];
  // The fullest rows show every column, so they come first and the others are fitted to them.
  for (const row of [...rows].sort((a, b) => b.length - a.length)) {
    for (const cell of row) {
      const hits = bands.filter((b) => overlap(b, cell) > 0);
      if (hits.length === 0) {
        bands.push({ x0: cell.x0, x1: cell.x1 });
      } else if (hits.length === 1) {
        // Grow the column, but never into its neighbours.
        const band = hits[0];
        const leftWall = Math.max(-Infinity, ...bands.filter((b) => b.x1 <= band.x0).map((b) => b.x1));
        const rightWall = Math.min(Infinity, ...bands.filter((b) => b.x0 >= band.x1).map((b) => b.x0));
        band.x0 = Math.max(leftWall, Math.min(band.x0, cell.x0));
        band.x1 = Math.min(rightWall, Math.max(band.x1, cell.x1));
      }
      // A cell across several columns is a merged cell and says nothing about where they are.
    }
  }
  bands.sort((a, b) => a.x0 - b.x0);

  // A heading that is not above its numbers can look like a column of its own. Join close
  // neighbours that are never both filled in the same row.
  for (let i = 0; i + 1 < bands.length; ) {
    const [a, b] = [bands[i], bands[i + 1]];
    const both = rows.some((r) => r.some((c) => overlap(a, c) > 0) && r.some((c) => overlap(b, c) > 0));
    if (!both && b.x0 - a.x1 < 12) bands.splice(i, 2, { x0: a.x0, x1: b.x1 });
    else i++;
  }
  return bands;
}

function columnOf(cell: TextCell, bands: Band[]): number {
  let best = 0;
  let bestOverlap = -Infinity;
  bands.forEach((band, i) => {
    const o = overlap(band, cell);
    if (o > bestOverlap) {
      best = i;
      bestOverlap = o;
    }
  });
  return best;
}

function placeRow(row: TextCell[], bands: Band[]): string[] {
  const out: string[] = [];
  for (const cell of row) {
    // A merged cell starts in its first column.
    const spans = bands.findIndex((b) => overlap(b, cell) > 0);
    const several = bands.filter((b) => overlap(b, cell) > 0).length > 1;
    const col = several ? spans : columnOf(cell, bands);
    out[col] = out[col] ? `${out[col]} ${cell.text}` : cell.text;
  }
  return Array.from({ length: out.length }, (_, i) => out[i] ?? '');
}

/**
 * Turns the text of one page into rows. Inside a table every value lands in the column it sits
 * under, so an empty cell stays empty and does not pull the next value to the left.
 */
export function pageToTableRows(items: PositionedText[]): string[][] {
  const rows = groupTextRows(items);
  const out: string[][] = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i].length < 2) {
      out.push(rows[i].map((c) => c.text));
      i++;
      continue;
    }
    // A table runs on over up to two single-cell rows, such as a description that wraps.
    let end = i + 1;
    for (let j = end; j < rows.length && j - end <= 2; j++) if (rows[j].length >= 2) end = j + 1;
    const table = rows.slice(i, end);
    const bands = findColumns(table.filter((r) => r.length >= 2));
    out.push(...table.map((r) => placeRow(r, bands)));
    i = end;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Amounts                                                             */
/* ------------------------------------------------------------------ */

export type DecimalStyle = 'dot' | 'comma';

/** Whether a document writes 1,250.00 or 1.250,00, judged from all its cells. */
export function detectDecimalStyle(rows: string[][]): DecimalStyle {
  let dot = 0;
  let comma = 0;
  for (const cell of rows.flat()) {
    if (/\d\.\d{2}\)?-?\s*\D{0,3}$/.test(cell)) dot++;
    if (/\d,\d{2}\)?-?\s*\D{0,3}$/.test(cell)) comma++;
  }
  return comma > dot ? 'comma' : 'dot';
}

const CURRENCY = '[$€£¥₹₩₽₺]';
const AMOUNT = new RegExp(`^(${CURRENCY})?\\s?(\\d[\\d.,]*)\\s?(${CURRENCY})?$`);

export interface Amount {
  value: number;
  /** Excel number format that keeps the look of the original. */
  format: string;
}

/** Reads "1,250.00", "$1,250.00", "(45.20)" or "1.250,00 €". Null for anything that is not clearly an amount. */
export function parseAmount(raw: string, style: DecimalStyle): Amount | null {
  let text = raw.trim();
  let negative = false;
  if (/^\(.*\)$/.test(text)) {
    negative = true;
    text = text.slice(1, -1).trim();
  }
  const sign = /^[-−]|[-−]$/;
  if (!negative && sign.test(text)) {
    negative = true;
    text = text.replace(sign, '').trim();
  }
  const match = AMOUNT.exec(text);
  if (!match) return null;
  const [, before, digits, after] = match;
  const shape = style === 'dot' ? /^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/ : /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?$/;
  const parts = shape.exec(digits);
  if (!parts) return null;
  const whole = parts[1].replace(/[.,]/g, '');
  const decimals = parts[2] ?? '';
  // Leading zeros and very long numbers are IDs; Excel would drop digits.
  if (/^0\d/.test(whole) || whole.length + decimals.length > 15) return null;
  const value = Number(`${whole}.${decimals || '0'}`) * (negative ? -1 : 1);
  const grouped = parts[1] !== whole;
  let format = (grouped ? '#,##0' : '0') + (decimals ? `.${'0'.repeat(decimals.length)}` : '');
  if (before) format = `"${before}"${format}`;
  if (after) format = `${format} "${after}"`;
  return { value: Object.is(value, -0) ? 0 : value, format };
}
