/** What the extension shows. Tool ids come from src/lib/platform-tools.ts; the build fails on an unknown one. */

export const SITE_URL = 'https://www.pdfkitfree.online';

/** Quick links to the site in the popup. */
export const POPULAR_TOOL_IDS = [
  'compress-pdf',
  'pdf-to-word',
  'sign-pdf',
  'split-pdf',
  'video-compressor',
  'pdf-to-jpg',
  'remove-background',
  'image-to-text',
];

/** Tools that run inside the extension, in app.html. Keyed by the site tool they stand in for. */
export const BUILT_IN_TOOLS: { toolId: string; label: string; path: string }[] = [
  { toolId: 'merge-pdf', label: 'Merge PDF', path: 'app.html#merge' },
  { toolId: 'image-to-pdf', label: 'Images to PDF', path: 'app.html#images' },
  { toolId: 'compress-image', label: 'Compress image', path: 'app.html#compress' },
];

export interface MenuSection {
  id: string;
  title: string;
  toolIds: string[];
  /** The "all tools" link that ends the section. */
  more: { title: string; path: string };
  /** Where the section appears. A rule needs a key because one section can have several. */
  rules: {
    key: string;
    contexts: string[];
    targetUrlPatterns?: string[];
    documentUrlPatterns?: string[];
  }[];
}

/** Match patterns for a file extension. Paths are case-sensitive, and a pattern also covers the query string. */
function filePatterns(...extensions: string[]): string[] {
  return extensions
    .flatMap((ext) => [ext, ext.toUpperCase()])
    .flatMap((ext) => [`*://*/*.${ext}`, `*://*/*.${ext}?*`, `file:///*.${ext}`]);
}

export const MENU_SECTIONS: MenuSection[] = [
  {
    id: 'pdf',
    title: 'PDFKitFree PDF tools',
    toolIds: ['compress-pdf', 'merge-pdf', 'split-pdf', 'sign-pdf', 'pdf-to-word', 'pdf-to-excel', 'pdf-to-jpg', 'protect-pdf'],
    more: { title: 'All PDF tools', path: '/tools' },
    rules: [
      { key: 'link', contexts: ['link'], targetUrlPatterns: filePatterns('pdf') },
      { key: 'page', contexts: ['page', 'frame'], documentUrlPatterns: filePatterns('pdf') },
    ],
  },
  {
    id: 'image',
    title: 'PDFKitFree image tools',
    toolIds: ['compress-image', 'resize-image', 'crop-image', 'image-converter', 'remove-background', 'image-to-text', 'image-to-pdf'],
    more: { title: 'All image tools', path: '/image-tools' },
    rules: [{ key: 'image', contexts: ['image'] }],
  },
  {
    id: 'video',
    title: 'PDFKitFree video tools',
    toolIds: ['video-compressor', 'video-to-mp3', 'video-to-gif', 'video-trimmer', 'video-muter', 'video-rotator'],
    more: { title: 'All video tools', path: '/video-tools' },
    rules: [
      { key: 'video', contexts: ['video'] },
      { key: 'link', contexts: ['link'], targetUrlPatterns: filePatterns('mp4', 'mov', 'webm', 'mkv') },
    ],
  },
];
