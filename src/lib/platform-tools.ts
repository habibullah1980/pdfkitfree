import { TOOLS } from '@/lib/tools';

export type PlatformCategoryId =
  | 'pdf'
  | 'video'
  | 'image'
  | 'audio'
  | 'developer'
  | 'data'
  | 'text'
  | 'document'
  | 'design'
  | 'email';

export interface PlatformToolDefinition {
  id: string;
  slug: string;
  href: string;
  title: string;
  shortDescription: string;
  category: PlatformCategoryId;
  secondaryCategories?: PlatformCategoryId[];
  keywords: string[];
  isImplemented: boolean;
  /** True for dedicated standalone indexable routes; false for parameterized [size] sub-routes. */
  isPrimary: boolean;
  /** True for the 15 net-new M1-A tools so sitemap.ts derives them programmatically. */
  isNewM1A?: boolean;
  /** True to omit from global search results when another entry covers the same tool name. */
  excludeFromSearch?: boolean;
  badge?: string;
}

const PDF_PLATFORM_TOOLS: PlatformToolDefinition[] = TOOLS.map((t) => {
  const secondaryCategories: PlatformCategoryId[] = [];
  if (
    ['word-to-pdf', 'excel-to-pdf', 'powerpoint-to-pdf', 'pdf-to-word', 'pdf-to-excel', 'pdf-to-powerpoint'].includes(
      t.slug
    )
  ) {
    secondaryCategories.push('document');
  }
  if (t.slug === 'pdf-to-excel') {
    secondaryCategories.push('data');
  }
  return {
    id: t.id,
    slug: t.slug,
    href: `/tools/${t.slug}`,
    title: t.title,
    shortDescription: t.shortDescription,
    category: 'pdf',
    ...(secondaryCategories.length > 0 ? { secondaryCategories } : {}),
    keywords: t.keywords,
    isImplemented: t.isImplemented,
    isPrimary: true,
    badge: t.badge,
  };
});

const EXISTING_MEDIA_IMAGE_QR_TOOLS: PlatformToolDefinition[] = [
  {
    id: 'video-compressor',
    slug: 'video-compressor',
    href: '/video-compressor',
    title: 'Video Compressor',
    shortDescription: 'Shrink MP4, MOV, and WebM videos in your browser for email, WhatsApp, or Discord.',
    category: 'video',
    keywords: ['video', 'compress', 'mp4', 'mov', 'webm', 'smaller'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'video-to-mp3',
    slug: 'video-to-mp3',
    href: '/video-to-mp3',
    title: 'Video to MP3',
    shortDescription: 'Extract clean MP3 audio from any video file directly in your browser.',
    category: 'video',
    secondaryCategories: ['audio'],
    keywords: ['video', 'mp3', 'audio', 'extract', 'sound', 'mp4'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'video-to-gif',
    slug: 'video-to-gif',
    href: '/video-to-gif',
    title: 'Video to GIF',
    shortDescription: 'Convert short video clips into smooth, looping animated GIFs.',
    category: 'video',
    keywords: ['video', 'gif', 'animation', 'clip', 'loop'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'heic-to-jpg',
    slug: 'heic-to-jpg',
    href: '/heic-to-jpg',
    title: 'HEIC to JPG',
    shortDescription: 'Convert iPhone HEIC/HEIF photos to universal JPG images in bulk.',
    category: 'image',
    keywords: ['heic', 'jpg', 'iphone', 'photo', 'convert', 'heif'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'heic-to-png',
    slug: 'heic-to-png',
    href: '/heic-to-png',
    title: 'HEIC to PNG',
    shortDescription: 'Convert Apple HEIC photos to lossless PNG images in your browser.',
    category: 'image',
    keywords: ['heic', 'png', 'iphone', 'photo', 'convert', 'lossless'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'resize-image',
    slug: 'resize-image',
    href: '/resize-image',
    title: 'Resize Image',
    shortDescription: 'Resize photos by exact pixels, percentage, or social and passport presets.',
    category: 'image',
    keywords: ['resize', 'image', 'photo', 'pixels', 'instagram', 'passport'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'qr-code-generator',
    slug: 'qr-code-generator',
    href: '/qr-code-generator',
    title: 'QR Code Generator',
    shortDescription: 'Create custom QR codes for URLs, Wi-Fi, text, and phone numbers.',
    category: 'design',
    keywords: ['qr', 'code', 'generator', 'wifi', 'link', 'barcode'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'compress-pdf-to',
    slug: 'compress-pdf-to',
    href: '/compress-pdf-to/100kb',
    title: 'Compress PDF to Target Size',
    shortDescription: 'Compress PDF documents under 50 KB, 100 KB, 200 KB, or custom size targets.',
    category: 'pdf',
    keywords: ['compress', 'pdf', 'kb', 'size', 'target'],
    isImplemented: true,
    isPrimary: false,
  },
  {
    id: 'compress-video-to',
    slug: 'compress-video-to',
    href: '/compress-video-to/25mb',
    title: 'Compress Video to Target Size',
    shortDescription: 'Shrink video files to fit 10 MB, 25 MB, or 50 MB upload limits.',
    category: 'video',
    keywords: ['compress', 'video', 'mb', 'size', 'discord', 'email'],
    isImplemented: true,
    isPrimary: false,
  },
  {
    id: 'compress-image-to',
    slug: 'compress-image-to',
    href: '/compress-image-to/100kb',
    title: 'Compress Image to Target Size',
    shortDescription: 'Compress JPG and PNG images under 20 KB, 50 KB, 100 KB, and more.',
    category: 'image',
    keywords: ['compress', 'image', 'photo', 'kb', 'smaller', 'jpg'],
    isImplemented: true,
    isPrimary: false,
  },
];

const EXISTING_ESIGN_AI_TOOLS: PlatformToolDefinition[] = [
  {
    id: 'sign-pdf-standalone',
    slug: 'sign-pdf',
    href: '/sign-pdf',
    title: 'Sign PDF Workspace',
    shortDescription: 'Draw, type, or upload your signature and place it on any PDF page.',
    category: 'pdf',
    secondaryCategories: ['document'],
    keywords: ['sign', 'pdf', 'signature', 'esign'],
    isImplemented: true,
    isPrimary: true,
    excludeFromSearch: true,
  },
  {
    id: 'nda-esign',
    slug: 'nda-esign',
    href: '/nda-esign',
    title: 'NDA & eSign Workflow',
    shortDescription: 'Send, track, and collect legally binding e-signatures on NDAs and agreements.',
    category: 'pdf',
    secondaryCategories: ['document'],
    keywords: ['nda', 'esign', 'contract', 'agreement', 'signature'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'nda-generator',
    slug: 'nda-generator',
    href: '/nda-generator',
    title: 'Free NDA Generator',
    shortDescription: 'Generate a customizable Mutual or One-Way Non-Disclosure Agreement PDF.',
    category: 'pdf',
    secondaryCategories: ['document'],
    keywords: ['nda', 'generator', 'template', 'legal', 'contract'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'ai-assistant',
    slug: 'ai',
    href: '/ai',
    title: 'AI Document Assistant',
    shortDescription: 'Summarize, analyze, and ask questions about your PDF documents.',
    category: 'pdf',
    secondaryCategories: ['document'],
    keywords: ['ai', 'assistant', 'summarize', 'chat', 'pdf'],
    isImplemented: true,
    isPrimary: true,
  },
];

const M1A_NEW_TOOLS: PlatformToolDefinition[] = [
  {
    id: 'json-toolkit',
    slug: 'json-toolkit',
    href: '/json-toolkit',
    title: 'JSON Formatter & Validator',
    shortDescription: 'Format, minify, validate, and sort JSON keys alphabetically in your browser.',
    category: 'data',
    secondaryCategories: ['developer'],
    keywords: ['json', 'formatter', 'validator', 'beautify', 'minify', 'sort'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'format-converter',
    slug: 'format-converter',
    href: '/format-converter',
    title: 'JSON / YAML / XML Converter',
    shortDescription: 'Convert cleanly between JSON, YAML, and XML with instant validation.',
    category: 'data',
    secondaryCategories: ['developer'],
    keywords: ['json', 'yaml', 'xml', 'converter', 'transform'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'csv-toolkit',
    slug: 'csv-toolkit',
    href: '/csv-toolkit',
    title: 'CSV Viewer, Filter & JSON Converter',
    shortDescription: 'Inspect, filter, and convert CSV files to JSON with formula-injection protection.',
    category: 'data',
    keywords: ['csv', 'viewer', 'filter', 'json', 'spreadsheet', 'table'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'unit-converter',
    slug: 'unit-converter',
    href: '/unit-converter',
    title: 'Unit & Number Base Converter',
    shortDescription: 'Convert length, weight, temperature, data sizes, and arbitrary-precision number bases.',
    category: 'data',
    secondaryCategories: ['developer'],
    keywords: ['unit', 'converter', 'binary', 'hex', 'octal', 'decimal', 'base'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'code-formatter',
    slug: 'code-formatter',
    href: '/code-formatter',
    title: 'Code Formatter (Prettier)',
    shortDescription: 'Format JavaScript, TypeScript, HTML, CSS, JSON, and Markdown offline via Prettier.',
    category: 'developer',
    keywords: ['code', 'formatter', 'prettier', 'javascript', 'typescript', 'html', 'css'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'diff-toolkit',
    slug: 'diff-toolkit',
    href: '/diff-toolkit',
    title: 'Text Diff Checker',
    shortDescription: 'Compare two text snippets side-by-side with line-level additions and deletions.',
    category: 'developer',
    secondaryCategories: ['text'],
    keywords: ['diff', 'compare', 'text', 'changes'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'jwt-decoder',
    slug: 'jwt-decoder',
    href: '/jwt-decoder',
    title: 'JWT Decoder & HMAC Verifier',
    shortDescription: 'Decode JWT headers/claims and verify HS256/HS384/HS512 signatures locally via WebCrypto.',
    category: 'developer',
    keywords: ['jwt', 'token', 'decoder', 'hmac', 'hs256', 'claims'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'uuid-generator',
    slug: 'uuid-generator',
    href: '/uuid-generator',
    title: 'UUID & Crypto Token Generator',
    shortDescription: 'Generate cryptographically random UUID v4, UUID v7, Nano IDs, and hex/base64 tokens.',
    category: 'developer',
    keywords: ['uuid', 'v4', 'v7', 'nanoid', 'token', 'crypto', 'random'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'file-hash',
    slug: 'file-hash',
    href: '/file-hash',
    title: 'Streaming File Hash Checker',
    shortDescription: 'Compute MD5, SHA-256, SHA-512, and CRC32 checksums locally in a Web Worker.',
    category: 'developer',
    keywords: ['hash', 'checksum', 'md5', 'sha256', 'sha512', 'crc32', 'verify'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'cron-explainer',
    slug: 'cron-explainer',
    href: '/cron-explainer',
    title: 'Cron Expression Explainer',
    shortDescription: 'Translate cron schedules into plain English and preview upcoming execution timestamps.',
    category: 'developer',
    keywords: ['cron', 'schedule', 'explainer', 'parser', 'crontab'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'text-toolkit',
    slug: 'text-toolkit',
    href: '/text-toolkit',
    title: 'Word Counter & Text Toolkit',
    shortDescription: 'Count words and characters, convert text case, sort lines, and remove duplicates.',
    category: 'text',
    keywords: ['word', 'counter', 'case', 'sort', 'dedupe', 'text'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'markdown-toolkit',
    slug: 'markdown-toolkit',
    href: '/markdown-toolkit',
    title: 'Markdown Editor & HTML Export',
    shortDescription: 'Write Markdown with live sanitized preview, HTML export, and clean browser print.',
    category: 'text',
    secondaryCategories: ['developer'],
    keywords: ['markdown', 'editor', 'preview', 'html', 'print'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'html-to-markdown',
    slug: 'html-to-markdown',
    href: '/html-to-markdown',
    title: 'HTML to Markdown Converter',
    shortDescription: 'Convert HTML markup into clean GitHub-Flavored Markdown in your browser.',
    category: 'text',
    secondaryCategories: ['developer'],
    keywords: ['html', 'markdown', 'turndown', 'gfm', 'convert'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'markdown-to-word',
    slug: 'markdown-to-word',
    href: '/markdown-to-word',
    title: 'Markdown to Word (.docx)',
    shortDescription: 'Convert Markdown headings, lists, code blocks, and tables into a Word .docx file.',
    category: 'text',
    secondaryCategories: ['document'],
    keywords: ['markdown', 'word', 'docx', 'export', 'document'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'invoice-generator',
    slug: 'invoice-generator',
    href: '/invoice-generator',
    title: 'Branded PDF Invoice Generator',
    shortDescription: 'Create and download clean PDF invoices with line items, taxes, and optional logo.',
    category: 'text',
    secondaryCategories: ['document'],
    keywords: ['invoice', 'pdf', 'generator', 'billing', 'receipt'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
];

export const PLATFORM_TOOLS: PlatformToolDefinition[] = [
  ...PDF_PLATFORM_TOOLS,
  ...EXISTING_MEDIA_IMAGE_QR_TOOLS,
  ...EXISTING_ESIGN_AI_TOOLS,
  ...M1A_NEW_TOOLS,
];

export function getAllPlatformTools(): PlatformToolDefinition[] {
  return PLATFORM_TOOLS;
}

export function getToolsForCategory(categoryId: PlatformCategoryId): PlatformToolDefinition[] {
  return PLATFORM_TOOLS.filter(
    (t) => t.category === categoryId || t.secondaryCategories?.includes(categoryId)
  );
}

export function getPrimaryToolsForCategory(categoryId: PlatformCategoryId): PlatformToolDefinition[] {
  return PLATFORM_TOOLS.filter(
    (t) => t.category === categoryId && t.isPrimary && t.isImplemented
  );
}

export function getImplementedM1ATools(): PlatformToolDefinition[] {
  return PLATFORM_TOOLS.filter((t) => Boolean(t.isNewM1A) && t.isImplemented);
}

export function searchPlatformTools(query: string): PlatformToolDefinition[] {
  const q = query.trim().toLowerCase();
  const searchable = PLATFORM_TOOLS.filter((t) => !t.excludeFromSearch);
  if (!q) return searchable;
  return searchable.filter(
    (t) =>
      t.title.toLowerCase().includes(q) ||
      t.shortDescription.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.toLowerCase().includes(q))
  );
}
