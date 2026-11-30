import { TOOLS } from '../src/lib/tools.ts';
import { TOOL_SEO_DATA } from '../src/lib/tool-content.ts';
import { BLOG_POSTS } from '../src/lib/blog-data.ts';

const TOOL_CLUSTERS = [
  {
    id: 'pdf-conversion',
    name: 'PDF Conversion Tools',
    slugs: [
      'jpg-to-pdf', 'png-to-pdf', 'word-to-pdf', 'excel-to-pdf', 'powerpoint-to-pdf',
      'html-to-pdf', 'pdf-to-word', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-excel',
      'pdf-to-powerpoint', 'pdf-to-pdfa',
    ],
  },
  {
    id: 'pdf-editing',
    name: 'PDF Editing & Organization',
    slugs: [
      'add-image-pdf', 'add-text-pdf', 'compare-pdf', 'crop-pdf', 'fill-pdf-form',
      'flatten-pdf', 'organize-pdf', 'rotate-pdf', 'remove-pages', 'merge-pdf',
      'split-pdf', 'extract-pages', 'add-page-numbers', 'annotate-pdf', 'add-watermark',
    ],
  },
  {
    id: 'pdf-security',
    name: 'PDF Security & Cryptography',
    slugs: [
      'protect-pdf', 'unlock-pdf', 'redact-pdf', 'sign-pdf', 'validate-signature',
    ],
  },
  {
    id: 'pdf-extraction',
    name: 'PDF Text & Media Extraction',
    slugs: [
      'extract-images', 'extract-text', 'ocr-pdf',
    ],
  },
  {
    id: 'pdf-optimization',
    name: 'PDF Optimization & Repair',
    slugs: [
      'compress-pdf', 'optimize-web-pdf', 'repair-pdf',
    ],
  },
];

function getSiblingToolsInCluster(slug) {
  const cluster = TOOL_CLUSTERS.find(c => c.slugs.includes(slug));
  if (!cluster) return [];
  return cluster.slugs.filter(s => s !== slug);
}

async function run() {
  const linkCounts = {};

  for (const t of TOOLS) {
    linkCounts[t.slug] = {
      fromToolsDirectory: 1,
      fromToolPages: 0,
      fromBlog: 0,
      fromHomepage: 0,
      total: 0
    };
  }

  // Homepage links
  const homeSlugs = ['merge-pdf', 'split-pdf', 'compress-pdf', 'sign-pdf', 'pdf-to-word', 'word-to-pdf', 'ocr-pdf', 'redact-pdf'];
  for (const s of homeSlugs) {
    if (linkCounts[s]) linkCounts[s].fromHomepage = 1;
  }

  // Sibling cluster links on each tool page
  for (const sourceTool of TOOLS) {
    const siblings = getSiblingToolsInCluster(sourceTool.slug);
    for (const sib of siblings) {
      if (linkCounts[sib]) linkCounts[sib].fromToolPages++;
    }

    // Direct related tools
    const seo = TOOL_SEO_DATA[sourceTool.slug];
    if (seo && seo.relatedToolSlugs) {
      for (const rel of seo.relatedToolSlugs) {
        if (linkCounts[rel] && !siblings.includes(rel)) {
          linkCounts[rel].fromToolPages++;
        }
      }
    }
  }

  // Special cross-links
  if (linkCounts['sign-pdf']) linkCounts['sign-pdf'].fromToolPages++; // from /sign-pdf
  if (linkCounts['validate-signature']) linkCounts['validate-signature'].fromToolPages++; // from /sign-pdf

  // Blog posts
  for (const post of BLOG_POSTS) {
    if (post.primaryToolSlug && linkCounts[post.primaryToolSlug]) {
      linkCounts[post.primaryToolSlug].fromBlog++;
    }
    if (post.relatedToolSlugs) {
      for (const rel of post.relatedToolSlugs) {
        if (linkCounts[rel]) linkCounts[rel].fromBlog++;
      }
    }
  }

  // Totals
  for (const t of TOOLS) {
    const item = linkCounts[t.slug];
    item.total = item.fromToolsDirectory + item.fromToolPages + item.fromBlog + item.fromHomepage;
  }

  console.log('SLUG'.padEnd(22), 'BEFORE'.padStart(6), 'AFTER'.padStart(6), '  BREAKDOWN (ToolsDir / ToolPages / Blog / Home)');
  console.log('='.repeat(80));

  const beforeCounts = {
    'merge-pdf': 6, 'split-pdf': 2, 'remove-pages': 2, 'extract-pages': 2, 'organize-pdf': 2,
    'rotate-pdf': 2, 'add-page-numbers': 2, 'compress-pdf': 3, 'repair-pdf': 1, 'optimize-web-pdf': 1,
    'jpg-to-pdf': 1, 'png-to-pdf': 1, 'word-to-pdf': 1, 'excel-to-pdf': 1, 'powerpoint-to-pdf': 1,
    'html-to-pdf': 1, 'pdf-to-jpg': 1, 'pdf-to-png': 1, 'pdf-to-word': 2, 'pdf-to-excel': 1,
    'pdf-to-powerpoint': 1, 'pdf-to-pdfa': 1, 'add-text-pdf': 1, 'add-image-pdf': 1, 'annotate-pdf': 1,
    'add-watermark': 1, 'crop-pdf': 1, 'flatten-pdf': 1, 'protect-pdf': 1, 'unlock-pdf': 1,
    'redact-pdf': 4, 'validate-signature': 1, 'extract-text': 1, 'extract-images': 1, 'compare-pdf': 1,
    'fill-pdf-form': 1, 'ocr-pdf': 4, 'sign-pdf': 6
  };

  let minAfter = 999;
  let maxAfter = 0;
  let sumAfter = 0;

  for (const [slug, data] of Object.entries(linkCounts)) {
    const before = beforeCounts[slug] || 1;
    const after = data.total;
    if (after < minAfter) minAfter = after;
    if (after > maxAfter) maxAfter = after;
    sumAfter += after;

    const breakdown = `${data.fromToolsDirectory} / ${String(data.fromToolPages).padStart(2)} / ${String(data.fromBlog).padStart(2)} / ${data.fromHomepage}`;
    console.log(slug.padEnd(22), String(before).padStart(6), String(after).padStart(6), '   ', breakdown);
  }

  console.log('='.repeat(80));
  console.log(`38 Tools Audit | Min Inbound Links: ${minAfter} | Max Inbound Links: ${maxAfter} | Average Inbound Links: ${(sumAfter / 38).toFixed(1)}`);
}

run();
