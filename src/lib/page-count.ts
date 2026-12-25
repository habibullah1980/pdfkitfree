const NAMED_SIZES: [string, number, number][] = [
  ['A3', 297, 420], ['A4', 210, 297], ['A5', 148, 210], ['A6', 105, 148],
  ['US Letter', 215.9, 279.4], ['US Legal', 215.9, 355.6], ['Tabloid', 279.4, 431.8],
];

/** "A4 portrait", or the size in millimetres when it has no common name. Takes points. */
export function describePageSize(width: number, height: number): string {
  const mm = [width, height].map((v) => (v * 25.4) / 72);
  const [short, long] = [Math.min(...mm), Math.max(...mm)];
  const known = NAMED_SIZES.find(([, s, l]) => Math.abs(s - short) < 2 && Math.abs(l - long) < 2);
  const way = long - short < 1 ? 'square' : width > height ? 'landscape' : 'portrait';
  return known ? `${known[0]} ${way}` : `${Math.round(mm[0])} × ${Math.round(mm[1])} mm`;
}

export interface CountRow {
  name: string;
  pages?: number;
  size?: string;
  bytes: number;
  error?: string;
}

/** A spreadsheet of the result. A name that starts like a formula gets a quote mark, so it stays text. */
export function countsToCsv(rows: CountRow[]): string {
  const cell = (v: string | number) => {
    const text = String(v);
    const safe = typeof v === 'string' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  };
  const total = rows.reduce((sum, r) => sum + (r.pages ?? 0), 0);
  return [['File', 'Pages', 'Page size', 'Size in KB'], ...rows.map((r) => [r.name, r.pages ?? r.error ?? '', r.size ?? '', Math.round(r.bytes / 1024)]), ['Total', total, '', '']]
    .map((row) => row.map(cell).join(','))
    .join('\r\n');
}
