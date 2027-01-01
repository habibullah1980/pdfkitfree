// Same ranking as searchTools() in src/lib/platform-tools.ts (tests/extension.test.ts compares the two).
// Each tool is { label, title, text, keywords, category, popularRank }, in registry order;
// category is a number, its place in the site's menu order.

function wordStarts(text, q) {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .some((word) => word.startsWith(q));
}

function scorePhrase(tool, q) {
  if (tool.label.toLowerCase().startsWith(q)) return 3;
  if (wordStarts(tool.label, q) || wordStarts(tool.title, q)) return 2;
  if (tool.keywords.some((k) => k.toLowerCase().includes(q))) return 1;
  if (tool.text.toLowerCase().includes(q) || tool.title.toLowerCase().includes(q)) return 0.5;
  return 0;
}

function scoreTool(tool, q) {
  const whole = scorePhrase(tool, q);
  if (whole > 0 || !q.includes(' ')) return whole;
  const parts = q.split(' ').map((word) => scorePhrase(tool, word));
  return parts.every((s) => s > 0) ? Math.min(...parts) - 0.01 : 0;
}

/** The matching tools, best first. */
function searchTools(tools, query) {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) return [];
  return tools
    .map((tool, index) => ({ tool, index, score: scoreTool(tool, q) }))
    .filter((r) => r.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.tool.category - b.tool.category ||
        (a.tool.popularRank ?? 999) - (b.tool.popularRank ?? 999) ||
        a.index - b.index
    )
    .map((r) => r.tool);
}
