export type PageRangeResult = { pages: number[]; error: null } | { pages: null; error: string };

/** Reads page numbers such as "1-3, 7". Pages are 1-based, unique and in document order. */
export function parsePageRanges(input: string, pageCount: number): PageRangeResult {
  const pages = new Set<number>();
  for (const part of input.split(/[,;]/).map((p) => p.trim()).filter(Boolean)) {
    const match = /^(\d+)(?:\s*[-–—]\s*(\d+))?$/.exec(part);
    if (!match) return { pages: null, error: `"${part}" is not a page number. Use numbers and ranges like 1-3, 7.` };
    const a = Number(match[1]);
    const b = match[2] === undefined ? a : Number(match[2]);
    const from = Math.min(a, b);
    const to = Math.max(a, b);
    if (from < 1 || to > pageCount) {
      return { pages: null, error: `This PDF has pages 1 to ${pageCount}. Check "${part}".` };
    }
    for (let n = from; n <= to; n++) pages.add(n);
  }
  return { pages: Array.from(pages).sort((x, y) => x - y), error: null };
}

/** Writes sorted page numbers the short way: [1, 2, 3, 7] becomes "1-3, 7". */
export function formatPageRanges(pages: number[]): string {
  const parts: string[] = [];
  for (let i = 0; i < pages.length; i++) {
    const start = pages[i];
    while (pages[i + 1] === pages[i] + 1) i++;
    parts.push(pages[i] === start ? `${start}` : `${start}-${pages[i]}`);
  }
  return parts.join(', ');
}
