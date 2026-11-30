import { TOOLS, ToolDefinition } from '@/lib/tools';

export interface ToolCluster {
  id: string;
  name: string;
  shortName: string;
  description: string;
  slugs: string[];
}

export const TOOL_CLUSTERS: ToolCluster[] = [
  {
    id: 'pdf-conversion',
    name: 'PDF Conversion Tools',
    shortName: 'Conversion',
    description:
      'Convert between PDF and popular formats including Word, Excel, PowerPoint, JPG, PNG, and HTML with high visual fidelity and client-side privacy.',
    slugs: [
      'jpg-to-pdf',
      'png-to-pdf',
      'word-to-pdf',
      'excel-to-pdf',
      'pdf-to-word',
      'pdf-to-jpg',
      'pdf-to-png',
      'pdf-to-powerpoint',
      'powerpoint-to-pdf',
      'html-to-pdf',
      'pdf-to-excel',
      'pdf-to-pdfa',
    ],
  },
  {
    id: 'pdf-editing',
    name: 'PDF Editing & Organization',
    shortName: 'Editing',
    description:
      'Rearrange, crop, rotate, remove, merge, split, annotate, insert images or text, and fill interactive PDF documents directly in your browser.',
    slugs: [
      'add-image-pdf',
      'add-text-pdf',
      'compare-pdf',
      'crop-pdf',
      'fill-pdf-form',
      'flatten-pdf',
      'organize-pdf',
      'rotate-pdf',
      'remove-pages',
      'merge-pdf',
      'split-pdf',
      'extract-pages',
      'add-page-numbers',
      'annotate-pdf',
      'add-watermark',
    ],
  },
  {
    id: 'pdf-security',
    name: 'PDF Security & Cryptography',
    shortName: 'Security',
    description:
      'Protect documents with strong passwords, unlock authorized files, redact sensitive content, sign agreements, and validate digital certificates.',
    slugs: [
      'protect-pdf',
      'unlock-pdf',
      'redact-pdf',
      'sign-pdf',
      'validate-signature',
    ],
  },
  {
    id: 'pdf-extraction',
    name: 'PDF Text & Media Extraction',
    shortName: 'Extraction',
    description:
      'Extract raw text, salvage embedded photos, and perform optical character recognition (OCR) on scanned documents client-side.',
    slugs: [
      'extract-images',
      'extract-text',
      'ocr-pdf',
    ],
  },
  {
    id: 'pdf-optimization',
    name: 'PDF Optimization & Repair',
    shortName: 'Optimization',
    description:
      'Compress large PDF files, optimize document trees for fast web streaming, and reconstruct damaged or malformed PDF structures.',
    slugs: [
      'compress-pdf',
      'optimize-web-pdf',
      'repair-pdf',
    ],
  },
];

/**
 * Returns the cluster that contains the given tool slug.
 */
export function getClusterByToolSlug(slug: string): ToolCluster | undefined {
  return TOOL_CLUSTERS.find((c) => c.slugs.includes(slug));
}

/**
 * Returns all sibling tool definitions in the same cluster, excluding the current tool.
 */
export function getSiblingToolsInCluster(slug: string): ToolDefinition[] {
  const cluster = getClusterByToolSlug(slug);
  if (!cluster) return [];

  return cluster.slugs
    .filter((s) => s !== slug)
    .map((s) => TOOLS.find((t) => t.slug === s))
    .filter((t): t is ToolDefinition => Boolean(t));
}

/**
 * Returns tools grouped by cluster.
 */
export function getToolsByCluster(): { cluster: ToolCluster; tools: ToolDefinition[] }[] {
  return TOOL_CLUSTERS.map((cluster) => ({
    cluster,
    tools: cluster.slugs
      .map((slug) => TOOLS.find((t) => t.slug === slug))
      .filter((t): t is ToolDefinition => Boolean(t)),
  }));
}
