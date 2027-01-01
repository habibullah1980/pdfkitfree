import { TOOLS } from '@/lib/tools';
import { NAV_CATEGORIES } from '@/lib/nav-categories';

/** The five tool categories plus file sharing and eSign. Every tool belongs to exactly one. */
export type NavCategoryId = 'pdf' | 'video' | 'image' | 'developer' | 'text' | 'share' | 'esign';

export interface PlatformToolDefinition {
  id: string;
  slug: string;
  /** Where menus, search and cards link to. */
  href: string;
  /** The indexable page behind href, when href carries a query string. */
  pagePath?: string;
  /** Page title (unchanged, long form). */
  title: string;
  /** Short label used in every menu, the drawer, the directory and search. */
  navLabel: string;
  shortDescription: string;
  category: NavCategoryId;
  /** Group within the category; must be one of that category's `groups`. */
  group: string;
  /** 1 = most popular in its category. Omitted when not popular. */
  popularRank?: number;
  keywords: string[];
  isImplemented: boolean;
  isPrimary: boolean;
  /** Default 'always'. 'requires-ai' rows only show when the server has an AI key. */
  availability?: 'always' | 'requires-ai';
  isNewM1A?: boolean;
  badge?: string;
}

export interface ToolQueryOptions {
  aiEnabled?: boolean;
}

/* ------------------------------------------------------------------ */
/* PDF tools: labels, groups and popularity (spec section 2.2)         */
/* ------------------------------------------------------------------ */

const PDF_LAYOUT: Record<string, { group: string; navLabel: string; popularRank?: number; extraKeywords?: string[] }> = {
  'merge-pdf': { group: 'Organize', navLabel: 'Merge PDF', popularRank: 1, extraKeywords: ['combine', 'join'] },
  'split-pdf': { group: 'Organize', navLabel: 'Split PDF', popularRank: 4 },
  'remove-pages': { group: 'Organize', navLabel: 'Remove pages' },
  'remove-blank-pages': { group: 'Organize', navLabel: 'Remove blank pages', extraKeywords: ['empty', 'scan', 'detect'] },
  'extract-pages': { group: 'Organize', navLabel: 'Extract pages' },
  'organize-pdf': { group: 'Organize', navLabel: 'Organize pages', extraKeywords: ['reorder', 'rearrange', 'sort', 'move', 'delete'] },
  'rotate-pdf': { group: 'Organize', navLabel: 'Rotate PDF' },
  'add-page-numbers': { group: 'Organize', navLabel: 'Page numbers' },
  'pdf-page-counter': { group: 'Organize', navLabel: 'PDF page counter', extraKeywords: ['count', 'number of pages', 'how many'] },
  'pdf-booklet': { group: 'Organize', navLabel: 'PDF booklet maker', extraKeywords: ['saddle stitch', 'imposition', '2-up'] },
  'compress-pdf': { group: 'Compress & repair', navLabel: 'Compress PDF', popularRank: 2, extraKeywords: ['shrink', 'reduce', 'pdf compressor'] },
  'repair-pdf': { group: 'Compress & repair', navLabel: 'Repair PDF' },
  'optimize-web-pdf': { group: 'Compress & repair', navLabel: 'Optimize for web' },
  'jpg-to-pdf': { group: 'Convert to PDF', navLabel: 'JPG to PDF', popularRank: 6, extraKeywords: ['photo', 'picture'] },
  'png-to-pdf': { group: 'Convert to PDF', navLabel: 'PNG to PDF', extraKeywords: ['photo', 'picture'] },
  'word-to-pdf': { group: 'Convert to PDF', navLabel: 'Word to PDF', popularRank: 7, extraKeywords: ['doc', 'docx'] },
  'excel-to-pdf': { group: 'Convert to PDF', navLabel: 'Excel to PDF' },
  'powerpoint-to-pdf': { group: 'Convert to PDF', navLabel: 'PowerPoint to PDF' },
  'html-to-pdf': { group: 'Convert to PDF', navLabel: 'HTML to PDF' },
  'pdf-to-jpg': { group: 'Convert from PDF', navLabel: 'PDF to JPG' },
  'pdf-to-png': { group: 'Convert from PDF', navLabel: 'PDF to PNG' },
  'pdf-to-word': { group: 'Convert from PDF', navLabel: 'PDF to Word', popularRank: 3, extraKeywords: ['doc', 'docx'] },
  'pdf-to-excel': { group: 'Convert from PDF', navLabel: 'PDF to Excel', extraKeywords: ['xlsx', 'csv', 'table', 'spreadsheet'] },
  'pdf-to-powerpoint': { group: 'Convert from PDF', navLabel: 'PDF to PowerPoint' },
  'pdf-to-pdfa': { group: 'Convert from PDF', navLabel: 'PDF to PDF/A' },
  'add-text-pdf': { group: 'Edit', navLabel: 'Add text', popularRank: 5 },
  'add-image-pdf': { group: 'Edit', navLabel: 'Add image' },
  'annotate-pdf': { group: 'Edit', navLabel: 'Annotate PDF', extraKeywords: ['comment', 'note'] },
  'add-watermark': { group: 'Edit', navLabel: 'Add watermark' },
  'crop-pdf': { group: 'Edit', navLabel: 'Crop pages' },
  'resize-pdf-pages': { group: 'Edit', navLabel: 'Resize PDF pages', extraKeywords: ['a4', 'letter', 'page size'] },
  'grayscale-pdf': { group: 'Edit', navLabel: 'Grayscale PDF', extraKeywords: ['black and white', 'monochrome'] },
  'bates-numbering-pdf': { group: 'Edit', navLabel: 'Bates numbering', extraKeywords: ['legal', 'stamp', 'discovery'] },
  'edit-pdf-metadata': { group: 'Edit', navLabel: 'Edit PDF metadata', extraKeywords: ['properties', 'author', 'title', 'strip'] },
  'flatten-pdf': { group: 'Edit', navLabel: 'Flatten PDF' },
  'fill-pdf-form': { group: 'Edit', navLabel: 'Fill PDF form' },
  'sign-pdf': { group: 'Edit', navLabel: 'Sign PDF', extraKeywords: ['sign', 'signature', 'esign'] },
  'protect-pdf': { group: 'Security', navLabel: 'Protect PDF', popularRank: 8 },
  'unlock-pdf': { group: 'Security', navLabel: 'Unlock PDF' },
  'redact-pdf': { group: 'Security', navLabel: 'Redact PDF' },
  'validate-signature': { group: 'Security', navLabel: 'Check PDF for signatures' },
  'ocr-pdf': { group: 'OCR, extract & compare', navLabel: 'OCR scanned PDF' },
  'extract-text': { group: 'OCR, extract & compare', navLabel: 'Extract text' },
  'extract-images': { group: 'OCR, extract & compare', navLabel: 'Extract images' },
  'extract-pdf-attachments': { group: 'OCR, extract & compare', navLabel: 'Extract attachments', extraKeywords: ['embedded', 'files', 'portfolio'] },
  'inspect-pdf': { group: 'OCR, extract & compare', navLabel: 'Inspect PDF', extraKeywords: ['structure', 'fonts', 'version', 'analyze'] },
  'compare-pdf': { group: 'OCR, extract & compare', navLabel: 'Compare PDFs' },
};

/** Registry order for PDF rows follows the group order of section 2.2. */
const PDF_ORDER = Object.keys(PDF_LAYOUT);

const PDF_PLATFORM_TOOLS: PlatformToolDefinition[] = PDF_ORDER.map((slug) => {
  const t = TOOLS.find((tool) => tool.slug === slug);
  if (!t) throw new Error(`platform-tools: PDF tool "${slug}" is missing from TOOLS`);
  const layout = PDF_LAYOUT[slug];
  return {
    id: t.id,
    slug: t.slug,
    href: `/tools/${t.slug}`,
    title: t.title,
    navLabel: layout.navLabel,
    shortDescription: t.shortDescription,
    category: 'pdf',
    group: layout.group,
    ...(layout.popularRank ? { popularRank: layout.popularRank } : {}),
    keywords: [...t.keywords, ...(layout.extraKeywords ?? [])],
    isImplemented: t.isImplemented,
    isPrimary: true,
    badge: t.badge,
  };
});

/* ------------------------------------------------------------------ */
/* Video, image, developer, text, eSign and AI rows                    */
/* ------------------------------------------------------------------ */

const OTHER_TOOLS: PlatformToolDefinition[] = [
  // Video & audio
  {
    id: 'video-compressor',
    slug: 'video-compressor',
    href: '/video-compressor',
    title: 'Video Compressor',
    navLabel: 'Video Compressor',
    shortDescription: 'Shrink MP4, MOV and WebM videos for email, WhatsApp or Discord.',
    category: 'video',
    group: 'Video',
    popularRank: 1,
    keywords: ['video', 'compress', 'compressor', 'mp4', 'mov', 'webm', 'smaller', 'shrink', 'reduce'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'video-to-mp3',
    slug: 'video-to-mp3',
    href: '/video-to-mp3',
    title: 'Video to MP3',
    navLabel: 'Video to MP3',
    shortDescription: 'Save the sound from any video as a clean MP3 file.',
    category: 'video',
    group: 'Video',
    popularRank: 2,
    keywords: ['video', 'mp3', 'audio', 'extract', 'sound', 'mp4'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'video-to-gif',
    slug: 'video-to-gif',
    href: '/video-to-gif',
    title: 'Video to GIF',
    navLabel: 'Video to GIF',
    shortDescription: 'Turn a short clip into a smooth, looping GIF.',
    category: 'video',
    group: 'Video',
    popularRank: 3,
    keywords: ['video', 'gif', 'animation', 'clip', 'loop'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'video-trimmer',
    slug: 'video-trimmer',
    href: '/tools/video-trimmer',
    title: 'Video Trimmer',
    navLabel: 'Video trimmer',
    shortDescription: 'Trim video clips by start and end timestamps in your browser.',
    category: 'video',
    group: 'Video',
    popularRank: 4,
    keywords: ['video', 'trim', 'cut', 'clip', 'mp4', 'webm'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'video-muter',
    slug: 'video-muter',
    href: '/tools/video-muter',
    title: 'Video Muter',
    navLabel: 'Video muter',
    shortDescription: 'Remove the audio track completely from a video in your browser.',
    category: 'video',
    group: 'Video',
    popularRank: 5,
    keywords: ['video', 'mute', 'remove audio', 'silent', 'mp4'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'video-rotator',
    slug: 'video-rotator',
    href: '/tools/video-rotator',
    title: 'Video Rotator',
    navLabel: 'Video rotator',
    shortDescription: 'Rotate videos 90°, 180°, or 270° with live preview.',
    category: 'video',
    group: 'Video',
    popularRank: 6,
    keywords: ['video', 'rotate', 'orientation', '90', '180', '270'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'video-frame-extractor',
    slug: 'video-frame-extractor',
    href: '/tools/video-frame-extractor',
    title: 'Video Frame Extractor',
    navLabel: 'Extract video frames',
    shortDescription: 'Save PNG or JPG still frames at any timestamp or as a ZIP.',
    category: 'video',
    group: 'Video',
    popularRank: 7,
    keywords: ['video', 'frame', 'screenshot', 'snapshot', 'png', 'jpg'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'gif-to-mp4',
    slug: 'gif-to-mp4',
    href: '/gif-to-mp4',
    title: 'GIF to MP4 Converter',
    navLabel: 'GIF to MP4',
    shortDescription: 'Turn an animated GIF into a small MP4 video.',
    category: 'video',
    group: 'Video',
    keywords: ['gif', 'mp4', 'video', 'convert', 'instagram', 'whatsapp', 'animation'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'audio-converter',
    slug: 'audio-converter',
    href: '/audio-converter',
    title: 'Audio Converter',
    navLabel: 'Audio converter',
    shortDescription: 'Convert MP3, WAV, M4A, FLAC and OGG sound files, many at once.',
    category: 'video',
    group: 'Audio',
    popularRank: 8,
    keywords: ['audio', 'converter', 'convert', 'mp3', 'wav', 'ogg', 'm4a', 'flac', 'aac', 'opus', 'music', 'sound', 'wav to mp3', 'm4a to mp3', 'mp3 to ogg', 'mp3 to wav', 'compress mp3'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  // Image & QR
  {
    id: 'heic-to-jpg',
    slug: 'heic-to-jpg',
    href: '/heic-to-jpg',
    title: 'HEIC to JPG',
    navLabel: 'HEIC to JPG',
    shortDescription: 'Convert iPhone HEIC photos to JPG, many at once.',
    category: 'image',
    group: 'Convert',
    popularRank: 1,
    keywords: ['heic', 'jpg', 'iphone', 'photo', 'picture', 'convert', 'heif'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'heic-to-png',
    slug: 'heic-to-png',
    href: '/heic-to-png',
    title: 'HEIC to PNG',
    navLabel: 'HEIC to PNG',
    shortDescription: 'Convert iPhone HEIC photos to lossless PNG images.',
    category: 'image',
    group: 'Convert',
    keywords: ['heic', 'png', 'iphone', 'photo', 'picture', 'convert', 'lossless'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'resize-image',
    slug: 'resize-image',
    href: '/resize-image',
    title: 'Resize Image',
    navLabel: 'Resize image',
    shortDescription: 'Resize photos to exact pixels, a percentage, or social and passport sizes.',
    category: 'image',
    group: 'Edit',
    popularRank: 4,
    keywords: ['resize', 'image', 'photo', 'picture', 'pixels', 'instagram', 'passport'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'compress-image',
    slug: 'compress-image',
    href: '/compress-image',
    title: 'Compress Image',
    navLabel: 'Compress image',
    shortDescription: 'Shrink JPG, PNG, WebP and HEIC pictures, up to 50 at once.',
    category: 'image',
    group: 'Edit',
    popularRank: 3,
    keywords: ['compress', 'image', 'photo', 'picture', 'kb', 'smaller', 'jpg', 'png', 'webp', 'heic', 'shrink', 'reduce'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'qr-code-generator',
    slug: 'qr-code-generator',
    href: '/qr-code-generator',
    title: 'QR Code Generator',
    navLabel: 'QR code generator',
    shortDescription: 'Make QR codes for links, Wi-Fi, text and phone numbers.',
    category: 'image',
    group: 'Create',
    popularRank: 7,
    keywords: ['qr', 'code', 'generator', 'wifi', 'link', 'barcode'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'jpg-to-webp',
    slug: 'jpg-to-webp',
    href: '/tools/jpg-to-webp',
    title: 'JPG to WebP Converter',
    navLabel: 'JPG to WebP',
    shortDescription: 'Convert JPG/JPEG photos to WebP with adjustable quality.',
    category: 'image',
    group: 'Convert',
    popularRank: 8,
    keywords: ['jpg', 'jpeg', 'webp', 'convert', 'compress'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'png-to-webp',
    slug: 'png-to-webp',
    href: '/tools/png-to-webp',
    title: 'PNG to WebP Converter',
    navLabel: 'PNG to WebP',
    shortDescription: 'Convert PNG images to WebP while preserving transparency.',
    category: 'image',
    group: 'Convert',
    keywords: ['png', 'webp', 'transparent', 'convert'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'image-converter',
    slug: 'image-converter',
    href: '/tools/image-converter',
    title: 'Image Format Converter',
    navLabel: 'Image converter',
    shortDescription: 'Convert between JPG, PNG, WebP, GIF, BMP, AVIF, and HEIC.',
    category: 'image',
    group: 'Convert',
    keywords: ['image', 'converter', 'jpg', 'png', 'webp', 'format'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'image-to-pdf',
    slug: 'image-to-pdf',
    href: '/tools/image-to-pdf',
    title: 'Image to PDF Scanner',
    navLabel: 'Image to PDF scanner',
    shortDescription: 'Scan and combine multiple images into a formatted PDF.',
    category: 'image',
    group: 'Create',
    keywords: ['image', 'pdf', 'scanner', 'photos', 'scan', 'a4'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'remove-background',
    slug: 'remove-background',
    href: '/remove-background',
    title: 'Remove Image Background',
    navLabel: 'Remove background',
    shortDescription: 'Cut out a person or product and save a transparent PNG.',
    category: 'image',
    group: 'Edit',
    popularRank: 2,
    keywords: ['background', 'remove', 'transparent', 'cut out', 'cutout', 'eraser', 'png', 'photo', 'white background'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'image-to-text',
    slug: 'image-to-text',
    href: '/image-to-text',
    title: 'Image to Text (OCR)',
    navLabel: 'Image to text',
    shortDescription: 'Copy the text out of photos and screenshots, in 14 languages.',
    category: 'image',
    group: 'Convert',
    popularRank: 5,
    keywords: ['ocr', 'text', 'photo', 'screenshot', 'read', 'scan', 'copy text', 'jpg to text', 'picture'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'crop-image',
    slug: 'crop-image',
    href: '/crop-image',
    title: 'Crop Image',
    navLabel: 'Crop image',
    shortDescription: 'Crop to a square, circle, passport shape or exact pixels.',
    category: 'image',
    group: 'Edit',
    popularRank: 6,
    keywords: ['crop', 'cut', 'trim', 'photo', 'picture', 'square', 'circle', 'passport'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'rotate-image',
    slug: 'rotate-image',
    href: '/rotate-image',
    title: 'Rotate and Flip Image',
    navLabel: 'Rotate & flip image',
    shortDescription: 'Turn, mirror and straighten a photo.',
    category: 'image',
    group: 'Edit',
    keywords: ['rotate', 'flip', 'mirror', 'turn', 'straighten', 'photo', 'picture', 'selfie'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'gif-maker',
    slug: 'gif-maker',
    href: '/gif-maker',
    title: 'GIF Maker',
    navLabel: 'GIF maker',
    shortDescription: 'Make an animated GIF from your photos and pictures.',
    category: 'image',
    group: 'Create',
    keywords: ['gif', 'maker', 'animated', 'animation', 'slideshow', 'images to gif', 'jpg to gif', 'png to gif', 'photo'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'compress-gif',
    slug: 'compress-gif',
    href: '/compress-gif',
    title: 'Compress GIF',
    navLabel: 'Compress GIF',
    shortDescription: 'Make an animated GIF smaller, with a choice of strength.',
    category: 'image',
    group: 'Edit',
    keywords: ['gif', 'compress', 'compressor', 'smaller', 'reduce', 'shrink', 'optimize', 'resize gif', 'discord'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  // Developer & data: Code
  {
    id: 'code-formatter',
    slug: 'code-formatter',
    href: '/code-formatter',
    title: 'Code Formatter (Prettier)',
    navLabel: 'Code formatter',
    shortDescription: 'Format JavaScript, TypeScript, HTML, CSS, JSON and Markdown with Prettier.',
    category: 'developer',
    group: 'Code',
    popularRank: 2,
    keywords: ['code', 'formatter', 'beautifier', 'prettier', 'javascript', 'typescript', 'html', 'css'],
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
    navLabel: 'Diff checker',
    shortDescription: 'Compare two texts side by side and see every added and removed line.',
    category: 'developer',
    group: 'Code',
    popularRank: 3,
    keywords: ['diff', 'compare', 'text', 'changes', 'checker'],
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
    navLabel: 'JWT decoder',
    shortDescription: 'Decode JWT headers and claims, and verify HS256/384/512 signatures locally.',
    category: 'developer',
    group: 'Code',
    popularRank: 4,
    keywords: ['jwt', 'token', 'decoder', 'decode', 'hmac', 'hs256', 'claims'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'uuid-generator',
    slug: 'uuid-generator',
    href: '/uuid-generator',
    title: 'UUID & Token Generator',
    navLabel: 'UUID generator',
    shortDescription: 'Generate random UUID v4, UUID v7, Nano IDs and hex tokens.',
    category: 'developer',
    group: 'Code',
    popularRank: 5,
    keywords: ['uuid', 'guid', 'v4', 'v7', 'nanoid', 'token', 'random', 'generator'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'file-hash',
    slug: 'file-hash',
    href: '/file-hash',
    title: 'File Hash Checker',
    navLabel: 'File hash checker',
    shortDescription: 'Compute MD5, SHA-256, SHA-512 and CRC32 checksums of any file.',
    category: 'developer',
    group: 'Code',
    popularRank: 8,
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
    navLabel: 'Cron explainer',
    shortDescription: 'Read cron schedules in plain English and see the next run times.',
    category: 'developer',
    group: 'Code',
    keywords: ['cron', 'schedule', 'explainer', 'crontab', 'expression'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  // Developer & data: Data
  {
    id: 'json-toolkit',
    slug: 'json-toolkit',
    href: '/json-toolkit',
    title: 'JSON Formatter & Validator',
    navLabel: 'JSON formatter',
    shortDescription: 'Format, minify, validate and sort JSON keys.',
    category: 'developer',
    group: 'Data',
    popularRank: 1,
    keywords: ['json', 'formatter', 'validator', 'beautify', 'beautifier', 'minify', 'sort', 'pretty print'],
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
    navLabel: 'JSON / YAML / XML converter',
    shortDescription: 'Convert between JSON, YAML and XML with instant validation.',
    category: 'developer',
    group: 'Data',
    popularRank: 6,
    keywords: ['json', 'yaml', 'xml', 'converter', 'convert', 'transform'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'csv-toolkit',
    slug: 'csv-toolkit',
    href: '/csv-toolkit',
    title: 'CSV Viewer & CSV to JSON',
    navLabel: 'CSV viewer',
    shortDescription: 'Open, filter and convert CSV files to JSON.',
    category: 'developer',
    group: 'Data',
    popularRank: 7,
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
    navLabel: 'Unit converter',
    shortDescription: 'Convert length, weight, temperature, data sizes and number bases.',
    category: 'developer',
    group: 'Data',
    keywords: ['unit', 'converter', 'binary', 'hex', 'octal', 'decimal', 'base'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  // Text & docs
  {
    id: 'text-toolkit',
    slug: 'text-toolkit',
    href: '/text-toolkit',
    title: 'Word Counter & Text Tools',
    navLabel: 'Word counter',
    shortDescription: 'Count words and characters, change case, sort lines and remove duplicates.',
    category: 'text',
    group: 'Write',
    popularRank: 1,
    keywords: ['word', 'counter', 'character', 'case', 'sort', 'dedupe', 'text'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'markdown-toolkit',
    slug: 'markdown-toolkit',
    href: '/markdown-toolkit',
    title: 'Markdown Editor',
    navLabel: 'Markdown editor',
    shortDescription: 'Write Markdown with a live preview, then export HTML or print.',
    category: 'text',
    group: 'Write',
    popularRank: 3,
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
    navLabel: 'HTML to Markdown',
    shortDescription: 'Turn HTML into clean GitHub-flavoured Markdown.',
    category: 'text',
    group: 'Convert',
    keywords: ['html', 'markdown', 'gfm', 'convert'],
    popularRank: 7,
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'markdown-to-word',
    slug: 'markdown-to-word',
    href: '/markdown-to-word',
    title: 'Markdown to Word Converter',
    navLabel: 'Markdown to Word',
    shortDescription: 'Turn Markdown headings, lists, code and tables into a Word file.',
    category: 'text',
    group: 'Convert',
    keywords: ['markdown', 'word', 'docx', 'doc', 'export', 'document'],
    popularRank: 8,
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'invoice-generator',
    slug: 'invoice-generator',
    href: '/invoice-generator',
    title: 'Free Invoice Generator',
    navLabel: 'Invoice generator',
    shortDescription: 'Create PDF invoices with line items, tax and your logo.',
    category: 'text',
    group: 'Business',
    popularRank: 4,
    keywords: ['invoice', 'pdf', 'generator', 'billing', 'receipt', 'maker'],
    isImplemented: true,
    isPrimary: true,
    isNewM1A: true,
    badge: 'New',
  },
  {
    id: 'resume-maker',
    slug: 'resume-maker',
    href: '/resume-maker',
    title: 'Free Resume Maker',
    navLabel: 'Resume maker',
    shortDescription: 'Fill in a form and download your resume or CV as a PDF.',
    category: 'text',
    group: 'Business',
    popularRank: 2,
    keywords: ['resume', 'cv', 'curriculum vitae', 'job', 'application', 'builder', 'maker', 'pdf'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'text-to-pdf',
    slug: 'text-to-pdf',
    href: '/text-to-pdf',
    title: 'Text to PDF Converter',
    navLabel: 'Text to PDF',
    shortDescription: 'Turn pasted text or a TXT file into a clean PDF.',
    category: 'text',
    group: 'Convert',
    popularRank: 5,
    keywords: ['text', 'txt', 'pdf', 'notepad', 'convert'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'markdown-to-pdf',
    slug: 'markdown-to-pdf',
    href: '/markdown-to-pdf',
    title: 'Markdown to PDF Converter',
    navLabel: 'Markdown to PDF',
    shortDescription: 'Turn Markdown with tables, code and lists into a PDF.',
    category: 'text',
    group: 'Convert',
    keywords: ['markdown', 'md', 'pdf', 'readme', 'convert'],
    popularRank: 6,
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  {
    id: 'share-files',
    slug: 'share-files',
    href: '/share-files',
    title: 'File Sharing Between Devices',
    navLabel: 'File sharing',
    shortDescription: 'Share files without uploading them, from one device to another, with a code or QR.',
    category: 'share',
    group: 'Share',
    popularRank: 1,
    keywords: ['share', 'sharing files', 'send', 'transfer', 'file', 'files', 'p2p', 'peer to peer', 'phone to pc', 'without uploading', 'instant', 'airdrop', 'wifi', 'large files', 'device', 'qr'],
    isImplemented: true,
    isPrimary: true,
    badge: 'New',
  },
  // eSign
  {
    id: 'nda-esign',
    slug: 'nda-esign',
    href: '/nda-esign?tab=generate',
    pagePath: '/nda-esign',
    title: 'NDA generator & eSign hub',
    navLabel: 'Create an NDA',
    shortDescription: 'Create a mutual, one-way or employee NDA and sign it.',
    category: 'esign',
    group: 'eSign',
    popularRank: 1,
    keywords: ['nda', 'generator', 'template', 'mutual', 'agreement', 'contract', 'esign', 'signature'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'nda-generator',
    slug: 'nda-generator',
    href: '/nda-generator',
    title: 'Sign an NDA online (upload & eSign)',
    navLabel: 'Upload & sign an NDA',
    shortDescription: 'Upload an NDA or contract you already have and sign it.',
    category: 'esign',
    group: 'eSign',
    popularRank: 2,
    keywords: ['nda', 'sign', 'signature', 'esign', 'upload', 'contract', 'send for signature'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'nda-templates',
    slug: 'nda-templates',
    href: '/nda-templates',
    title: 'Free NDA Templates',
    navLabel: 'Free NDA templates',
    shortDescription: 'Mutual, one-way and employee NDAs to download in Word or PDF.',
    category: 'esign',
    group: 'eSign',
    popularRank: 3,
    keywords: ['nda', 'template', 'mutual', 'one-way', 'unilateral', 'employee', 'confidentiality', 'word', 'docx'],
    isImplemented: true,
    isPrimary: true,
  },
  {
    id: 'contract-templates',
    slug: 'contract-templates',
    href: '/contract-templates',
    title: 'Free Contract Templates',
    navLabel: 'Contract templates',
    shortDescription: 'Contractor, rental and job offer letters in Word or PDF.',
    category: 'esign',
    group: 'eSign',
    popularRank: 4,
    keywords: ['contract', 'template', 'contractor', 'freelancer', 'rental', 'lease', 'rent', 'tenant', 'offer letter', 'job', 'word', 'docx'],
    isImplemented: true,
    isPrimary: true,
  },
  // AI (not counted, shown only when the server has an AI key)
  {
    id: 'ai-assistant',
    slug: 'ai',
    href: '/ai',
    title: 'AI Document Assistant',
    navLabel: 'AI document assistant',
    shortDescription: 'Summarize PDFs and ask questions about them.',
    category: 'pdf',
    group: 'OCR, extract & compare',
    keywords: ['ai', 'assistant', 'summarize', 'chat', 'pdf', 'questions'],
    isImplemented: true,
    isPrimary: true,
    availability: 'requires-ai',
  },
];

export const PLATFORM_TOOLS: PlatformToolDefinition[] = [...PDF_PLATFORM_TOOLS, ...OTHER_TOOLS];

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const isAvailable = (t: PlatformToolDefinition, opts?: ToolQueryOptions) =>
  (t.availability ?? 'always') === 'always' || Boolean(opts?.aiEnabled);

/** The page path for a tool (href without its query string). */
export function getToolPagePath(t: PlatformToolDefinition): string {
  return t.pagePath ?? t.href.split('?')[0];
}

/**
 * Where /tools/<slug> should go when that tool's page lives at another address.
 * Undefined when there is no such tool, or its page really is under /tools/.
 */
export function getMovedToolPath(slug: string): string | undefined {
  const tool = getAvailableTools().find((t) => t.slug === slug);
  if (!tool) return undefined;
  const path = getToolPagePath(tool);
  return path === `/tools/${slug}` ? undefined : path;
}

/** Every row, including 'requires-ai' ones. */
export function getAllPlatformTools(): PlatformToolDefinition[] {
  return PLATFORM_TOOLS;
}

/** Every row the visitor can use (requires-ai rows only when AI is enabled). */
export function getAvailableTools(opts?: ToolQueryOptions): PlatformToolDefinition[] {
  return PLATFORM_TOOLS.filter((t) => isAvailable(t, opts));
}

export function getToolById(id: string): PlatformToolDefinition | undefined {
  return PLATFORM_TOOLS.find((t) => t.id === id);
}

export function getToolBySlug(slug: string): PlatformToolDefinition | undefined {
  return PLATFORM_TOOLS.find((t) => t.slug === slug);
}

/** All tools of a category in registry order (no 'requires-ai' rows unless AI is enabled). */
export function getToolsByCategory(cat: NavCategoryId, opts?: ToolQueryOptions): PlatformToolDefinition[] {
  return PLATFORM_TOOLS.filter((t) => t.category === cat && isAvailable(t, opts));
}

/** Tools of a category grouped in the category's group order. Empty groups are left out. */
export function getToolsByGroup(
  cat: NavCategoryId,
  opts?: ToolQueryOptions
): { group: string; tools: PlatformToolDefinition[] }[] {
  const category = NAV_CATEGORIES.find((c) => c.id === cat);
  const tools = getToolsByCategory(cat, opts);
  const groups = category ? category.groups : Array.from(new Set(tools.map((t) => t.group)));
  return groups
    .map((group) => ({ group, tools: tools.filter((t) => t.group === group) }))
    .filter((g) => g.tools.length > 0);
}

/** The category's popular tools, ordered by popularRank. */
export function getPopularTools(cat: NavCategoryId, limit = 8, opts?: ToolQueryOptions): PlatformToolDefinition[] {
  return getToolsByCategory(cat, opts)
    .filter((t) => typeof t.popularRank === 'number')
    .sort((a, b) => (a.popularRank ?? 0) - (b.popularRank ?? 0))
    .slice(0, limit);
}

/** Number of tools in a category. Never counts 'requires-ai' rows. */
export function getCategoryCount(cat: NavCategoryId): number {
  return getToolsByCategory(cat).length;
}

/** Number of tools on the site. Never counts 'requires-ai' rows. */
export function getTotalToolCount(): number {
  return getAvailableTools().length;
}

/** Tools first added in M1-A (used by tests and OG images). */
export function getImplementedM1ATools(): PlatformToolDefinition[] {
  return PLATFORM_TOOLS.filter((t) => Boolean(t.isNewM1A) && t.isImplemented);
}

/** The tools shown in the search dialog before anything is typed: top 2 of each tool category + Sign PDF. */
export function getSearchDefaults(opts?: ToolQueryOptions): PlatformToolDefinition[] {
  const rows: PlatformToolDefinition[] = [];
  for (const cat of ['pdf', 'video', 'image', 'developer', 'text'] as NavCategoryId[]) {
    rows.push(...getPopularTools(cat, 2, opts));
  }
  const sign = getToolById('sign-pdf');
  if (sign) rows.push(sign);
  return rows;
}

const CATEGORY_ORDER: NavCategoryId[] = ['pdf', 'video', 'image', 'developer', 'text', 'share', 'esign'];

function wordStarts(text: string, q: string): boolean {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .some((w) => w.startsWith(q));
}

/**
 * Relevance score for one tool (0 = no match). See spec section 6.3.
 * A query of several words that does not match as a whole matches when every
 * word matches on its own; it then scores the lowest of its words, minus a little.
 */
export function scoreTool(t: PlatformToolDefinition, query: string): number {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!q) return 0;
  const whole = scorePhrase(t, q);
  if (whole > 0 || !q.includes(' ')) return whole;
  const parts = q.split(' ').map((w) => scorePhrase(t, w));
  return parts.every((s) => s > 0) ? Math.min(...parts) - 0.01 : 0;
}

function scorePhrase(t: PlatformToolDefinition, q: string): number {
  const label = t.navLabel.toLowerCase();
  if (label.startsWith(q)) return 3;
  if (wordStarts(t.navLabel, q) || wordStarts(t.title, q)) return 2;
  if (t.keywords.some((k) => k.toLowerCase().includes(q))) return 1;
  if (t.shortDescription.toLowerCase().includes(q) || t.title.toLowerCase().includes(q)) return 0.5;
  return 0;
}

/**
 * Search the registry. Ranked by score, then (within a category) popularRank,
 * then registry order. Categories keep their menu order on ties.
 */
export function searchTools(query: string, opts?: ToolQueryOptions): PlatformToolDefinition[] {
  const q = query.trim().toLowerCase();
  const pool = getAvailableTools(opts);
  if (!q) return pool;
  return pool
    .map((t, index) => ({ t, index, score: scoreTool(t, q) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const ca = CATEGORY_ORDER.indexOf(a.t.category);
      const cb = CATEGORY_ORDER.indexOf(b.t.category);
      if (ca !== cb) return ca - cb;
      const pa = a.t.popularRank ?? 999;
      const pb = b.t.popularRank ?? 999;
      if (pa !== pb) return pa - pb;
      return a.index - b.index;
    })
    .map((r) => r.t);
}
