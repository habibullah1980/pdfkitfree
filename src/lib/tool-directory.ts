import {
  getAvailableTools,
  getCategoryCount,
  getPopularTools,
  searchTools,
  type PlatformToolDefinition,
} from '@/lib/platform-tools';

/** The "Popular" links under the search box: the top 3 PDF tools and the top tool of three other categories. */
export function getDirectoryQuickLinks(): PlatformToolDefinition[] {
  return [
    ...getPopularTools('pdf', 3),
    ...getPopularTools('video', 1),
    ...getPopularTools('image', 1),
    ...getPopularTools('developer', 1),
  ];
}

/**
 * True when a card should carry the "Popular" label. At most one tool in ten per
 * category qualifies, because a label on most cards would mean nothing.
 */
export function isDirectoryPopular(tool: PlatformToolDefinition): boolean {
  return tool.popularRank !== undefined && tool.popularRank <= Math.floor(getCategoryCount(tool.category) / 10);
}

/** Levenshtein distance between two words. */
function editDistance(a: string, b: string): number {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    for (let j = 1; j <= b.length; j++) {
      current[j] = Math.min(
        previous[j] + 1,
        current[j - 1] + 1,
        previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    previous = current;
  }
  return previous[b.length];
}

/** The closest word used in a tool's label or keywords, or null when nothing is close. */
function nearestWord(word: string): string | null {
  if (word.length < 3) return null;
  let best: string | null = null;
  let bestDistance = Math.min(2, Math.ceil(word.length / 4)) + 1;
  for (const tool of getAvailableTools()) {
    for (const candidate of `${tool.navLabel} ${tool.keywords.join(' ')}`.toLowerCase().split(/[^a-z0-9]+/)) {
      if (candidate.length < 3) continue;
      const distance = editDistance(word, candidate);
      if (distance < bestDistance) {
        best = candidate;
        bestDistance = distance;
      }
    }
  }
  return best;
}

export interface SearchSuggestion {
  /** The corrected query, e.g. 'compress' for 'comprss'. */
  query: string;
  tools: PlatformToolDefinition[];
}

/** Corrects typos in a query that found nothing. Null when no correction finds a tool. */
export function suggestForQuery(query: string): SearchSuggestion | null {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const corrected = words.map((word) => (searchTools(word).length > 0 ? word : nearestWord(word)));
  if (corrected.some((word) => word === null)) return null;
  const next = corrected.join(' ');
  const tools = searchTools(next);
  return tools.length > 0 ? { query: next, tools } : null;
}
