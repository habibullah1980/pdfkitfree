import { Clapperboard, Code, FileSignature, FileText, Film, Image as ImageIcon, LayoutGrid, PenLine, PenTool, ShieldCheck, type LucideIcon } from 'lucide-react';
import { ESIGN_ACTIVE_PATHS, NAV_CATEGORIES } from '@/lib/nav-categories';
import { getAvailableTools, getToolById, getToolPagePath } from '@/lib/platform-tools';
import { IMAGE_SIZE_TARGETS, SIZE_TARGETS, VIDEO_SIZE_TARGETS, findTarget, type SizeTarget } from '@/lib/size-targets';

export type NavMenuId = 'convert' | 'compress' | 'tools' | 'esign';

export interface NavMenuLink {
  label: string;
  href: string;
}

export interface NavMenuColumn {
  title: string;
  icon: LucideIcon;
  /** Category page the heading links to. */
  hubHref?: string;
  /** One list per sub-column. */
  lists: NavMenuLink[][];
}

export interface NavMenu {
  id: NavMenuId;
  label: string;
  columns: NavMenuColumn[];
  /** CSS grid tracks of the desktop panel. */
  tracks: string;
}

/** Shorter names where the registry label would wrap in a narrow column. */
const SHORT_LABELS: Record<string, string> = {
  'validate-signature': 'Check signatures',
  'video-frame-extractor': 'Extract frames',
};

const tools = (...ids: string[]): NavMenuLink[] =>
  ids.map((id) => {
    const tool = getToolById(id);
    if (!tool) throw new Error(`Navigation menu lists unknown tool ${id}`);
    return { label: SHORT_LABELS[id] ?? tool.navLabel, href: tool.href };
  });

const sizes = (noun: string, prefix: string, list: SizeTarget[], ...slugs: string[]): NavMenuLink[] =>
  slugs.map((slug) => {
    const target = findTarget(list, slug);
    if (!target) throw new Error(`Navigation menu lists unknown size ${prefix}/${slug}`);
    return { label: `${noun} to ${target.label}`, href: `${prefix}/${slug}` };
  });

/**
 * The header's wide menus. Every available tool must appear in one of them,
 * apart from file sharing, which has its own header link
 * (checked in tests/navigation-registry.test.ts).
 */
export const NAV_MENUS: NavMenu[] = [
  {
    id: 'convert',
    label: 'Convert',
    tracks: '1fr 1fr 2.1fr 1fr 1.35fr',
    columns: [
      { title: 'Video & Audio', icon: Clapperboard, hubHref: '/video-tools', lists: [tools('video-to-mp3', 'audio-converter')] },
      {
        title: 'Image',
        icon: ImageIcon,
        hubHref: '/image-tools',
        lists: [tools('image-converter', 'heic-to-jpg', 'heic-to-png', 'jpg-to-webp', 'png-to-webp', 'image-to-text')],
      },
      {
        title: 'PDF & Documents',
        icon: FileText,
        hubHref: '/tools',
        lists: [
          tools('pdf-to-word', 'pdf-to-excel', 'pdf-to-powerpoint', 'pdf-to-jpg', 'pdf-to-png', 'pdf-to-pdfa', 'html-to-markdown', 'markdown-to-word'),
          tools('word-to-pdf', 'excel-to-pdf', 'powerpoint-to-pdf', 'jpg-to-pdf', 'png-to-pdf', 'html-to-pdf', 'image-to-pdf', 'text-to-pdf', 'markdown-to-pdf'),
        ],
      },
      { title: 'GIF', icon: Film, lists: [tools('video-to-gif', 'gif-to-mp4', 'gif-maker')] },
      { title: 'Others', icon: LayoutGrid, lists: [tools('unit-converter', 'format-converter')] },
    ],
  },
  {
    id: 'compress',
    label: 'Compress',
    tracks: 'repeat(4, 1fr)',
    columns: [
      {
        title: 'Video',
        icon: Clapperboard,
        hubHref: '/video-tools',
        lists: [[...tools('video-compressor'), ...sizes('Video', '/compress-video-to', VIDEO_SIZE_TARGETS, '10mb', '16mb', '25mb', '50mb')]],
      },
      {
        title: 'Image',
        icon: ImageIcon,
        hubHref: '/image-tools',
        lists: [[...tools('compress-image'), ...sizes('Image', '/compress-image-to', IMAGE_SIZE_TARGETS, '20kb', '50kb', '100kb', '200kb')]],
      },
      {
        title: 'PDF',
        icon: FileText,
        hubHref: '/tools',
        lists: [[...tools('compress-pdf'), ...sizes('PDF', '/compress-pdf-to', SIZE_TARGETS, '100kb', '200kb', '500kb', '1mb'), ...tools('optimize-web-pdf')]],
      },
      { title: 'GIF', icon: Film, lists: [tools('compress-gif')] },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    tracks: '3.2fr 1.14fr 1fr 1.05fr 1fr',
    columns: [
      {
        title: 'PDF Tools',
        icon: FileText,
        hubHref: '/tools',
        lists: [
          tools('merge-pdf', 'split-pdf', 'organize-pdf', 'rotate-pdf', 'crop-pdf', 'remove-pages', 'remove-blank-pages', 'extract-pages', 'add-page-numbers', 'resize-pdf-pages', 'pdf-booklet'),
          tools('add-text-pdf', 'add-image-pdf', 'annotate-pdf', 'fill-pdf-form', 'add-watermark', 'sign-pdf', 'protect-pdf', 'unlock-pdf', 'redact-pdf', 'flatten-pdf', 'repair-pdf'),
          tools('ocr-pdf', 'extract-text', 'extract-images', 'extract-pdf-attachments', 'compare-pdf', 'inspect-pdf', 'edit-pdf-metadata', 'grayscale-pdf', 'bates-numbering-pdf', 'pdf-page-counter', 'validate-signature'),
        ],
      },
      {
        title: 'Image Tools',
        icon: ImageIcon,
        hubHref: '/image-tools',
        lists: [tools('remove-background', 'resize-image', 'crop-image', 'rotate-image', 'qr-code-generator')],
      },
      {
        title: 'Video Tools',
        icon: Clapperboard,
        hubHref: '/video-tools',
        lists: [tools('video-trimmer', 'video-muter', 'video-rotator', 'video-frame-extractor')],
      },
      {
        title: 'Documents',
        icon: PenLine,
        hubHref: '/text-tools',
        lists: [tools('resume-maker', 'invoice-generator', 'text-toolkit', 'markdown-toolkit')],
      },
      {
        title: 'Developer',
        icon: Code,
        hubHref: '/developer-tools',
        lists: [tools('json-toolkit', 'code-formatter', 'csv-toolkit', 'diff-toolkit', 'jwt-decoder', 'uuid-generator', 'file-hash', 'cron-explainer')],
      },
    ],
  },
  {
    id: 'esign',
    label: 'eSign',
    tracks: 'repeat(4, 1fr)',
    columns: [
      { title: 'Sign a document', icon: PenTool, lists: [tools('sign-pdf', 'nda-generator')] },
      { title: 'NDAs', icon: ShieldCheck, lists: [tools('nda-esign', 'nda-templates')] },
      { title: 'Contracts', icon: FileSignature, lists: [tools('contract-templates')] },
    ],
  },
];

const under = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(prefix + '/');

/** The header menu that lights up on a page, or null (home, pricing, blog, file sharing...). */
export function menuForPath(pathname: string): NavMenuId | null {
  // Sign PDF is listed under both Tools and eSign; signing pages belong to eSign.
  if (ESIGN_ACTIVE_PATHS.some((p) => under(pathname, p))) return 'esign';
  if (['/compress-pdf-to', '/compress-video-to', '/compress-image-to'].some((p) => under(pathname, p))) return 'compress';
  const menu = NAV_MENUS.find((m) =>
    m.columns.some((c) => c.lists.some((l) => l.some((link) => link.href.split('?')[0] === pathname)))
  );
  if (menu) return menu.id;
  if (under(pathname, '/tools') || under(pathname, '/all-tools')) return 'tools';
  if (NAV_CATEGORIES.some((c) => c.hubHref && under(pathname, c.hubHref))) return 'tools';
  return getAvailableTools().some((t) => t.category !== 'share' && under(pathname, getToolPagePath(t))) ? 'tools' : null;
}
