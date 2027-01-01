import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { getCategoryCount, type NavCategoryId } from '@/lib/platform-tools';
import { getNavCategory, type NavCategory } from '@/lib/nav-categories';

export interface CategoryHubDefinition {
  id: Exclude<NavCategoryId, 'share' | 'esign'>;
  /** Route without the leading slash. */
  slug: string;
  /** H1 and breadcrumb label (from NAV_CATEGORIES). */
  name: string;
  /** Menu label (from NAV_CATEGORIES). */
  shortName: string;
  /** Intro paragraph under the H1. */
  description: string;
  metaTitle: string;
  metaDescription: string;
  category: NavCategory;
  /** Computed from the registry (>= 3 tools). */
  indexable: boolean;
  toolCount: number;
  /** Size landing routes shown as chips on the hub. */
  sizeRoute?: 'compress-pdf-to' | 'compress-video-to' | 'compress-image-to';
  /** The hub's best blog guides (slugs in blog-data.ts). */
  guideSlugs: string[];
}

interface HubConfig {
  id: CategoryHubDefinition['id'];
  description: string;
  metaTitle: (count: number) => string;
  metaDescription: string;
  sizeRoute?: CategoryHubDefinition['sizeRoute'];
  guideSlugs: string[];
}

const HUB_CONFIGS: HubConfig[] = [
  {
    id: 'pdf',
    description:
      'Free PDF tools that run in your browser: merge, split, compress, convert, edit, protect, OCR and sign PDFs without uploading them.',
    metaTitle: (n) => `Free Online PDF Tools – ${n} PDF Utilities | PDFKitFree`,
    metaDescription:
      'Merge, split, compress, convert, edit, sign and OCR PDFs in your browser. Free PDF tools with no sign-up, no watermark and no file uploads. Pick a tool.',
    sizeRoute: 'compress-pdf-to',
    guideSlugs: ['how-to-compress-pdf-without-losing-quality', 'how-to-merge-pdf-files-online', 'how-to-convert-pdf-to-word', 'how-to-convert-jpg-to-pdf', 'how-to-password-protect-a-pdf', 'how-to-make-scanned-pdf-searchable'],
  },
  {
    id: 'video',
    description:
      'Compress MP4, MOV and WebM videos, pull MP3 audio out of a clip, convert sound files to MP3, WAV or OGG, and turn videos into GIFs or GIFs into videos.',
    metaTitle: () => 'Free Video Tools – Compress, MP3 & GIF | PDFKitFree',
    metaDescription:
      'Free video tools in your browser: compress MP4 and MOV files for email or WhatsApp, convert video to MP3, trim clips and make GIFs. No watermark and no sign-up.',
    sizeRoute: 'compress-video-to',
    guideSlugs: ['how-to-compress-video-for-whatsapp', 'how-to-compress-a-video-for-email', 'how-to-compress-video-without-losing-quality'],
  },
  {
    id: 'image',
    description:
      'Remove the background from a photo, read text in pictures, convert iPhone HEIC photos, crop, rotate, resize and compress images, and make QR codes.',
    metaTitle: () => 'Free Image Tools – Background, OCR, Resize | PDFKitFree',
    metaDescription:
      'Free image tools: remove backgrounds, copy text from photos, convert HEIC to JPG, crop, resize and compress images. Runs in your browser, nothing uploaded.',
    sizeRoute: 'compress-image-to',
    guideSlugs: ['how-to-compress-an-image-to-50kb', 'how-to-convert-heic-to-jpg', 'how-to-convert-jpg-to-pdf'],
  },
  {
    id: 'developer',
    description:
      'Format and validate JSON, convert JSON, YAML and XML, view CSV files, format code, compare text, decode JWTs, generate UUIDs and check file hashes.',
    metaTitle: () => 'Free Developer Tools – JSON, JWT, UUID | PDFKitFree',
    metaDescription:
      'Free developer tools: JSON formatter, YAML and XML converter, CSV viewer, code formatter, diff checker, JWT decoder and UUID generator. All in your browser.',
    guideSlugs: [],
  },
  {
    id: 'text',
    description:
      'Make a resume or invoice as a PDF, count words and characters, write Markdown with a live preview, and turn text or Markdown into PDF and Word files.',
    metaTitle: () => 'Free Text Tools – Resume, Word Counter | PDFKitFree',
    metaDescription:
      'Free text tools: resume maker, invoice generator, word counter, Markdown editor, text to PDF, Markdown to PDF and Markdown to Word. Runs in your browser.',
    guideSlugs: [],
  },
];

export const CATEGORY_HUBS: CategoryHubDefinition[] = HUB_CONFIGS.map((cfg) => {
  const category = getNavCategory(cfg.id);
  const toolCount = getCategoryCount(cfg.id);
  return {
    id: cfg.id,
    slug: (category.hubHref ?? '/').replace(/^\//, ''),
    name: category.hubTitle ?? category.label,
    shortName: category.label,
    description: cfg.description,
    metaTitle: cfg.metaTitle(toolCount),
    metaDescription: cfg.metaDescription,
    category,
    indexable: toolCount >= 3,
    toolCount,
    sizeRoute: cfg.sizeRoute,
    guideSlugs: cfg.guideSlugs,
  };
});

export function getCategoryHubBySlug(slug: string): CategoryHubDefinition | undefined {
  return CATEGORY_HUBS.find((h) => h.slug === slug);
}

export function getCategoryHubById(id: NavCategoryId): CategoryHubDefinition | undefined {
  return CATEGORY_HUBS.find((h) => h.id === id);
}

/** The four non-PDF hubs that have enough tools to be indexed. */
export function getIndexableNewCategoryHubs(): CategoryHubDefinition[] {
  return CATEGORY_HUBS.filter((h) => h.id !== 'pdf' && h.indexable);
}

export function buildHubMetadata(slug: string): Metadata {
  const hub = getCategoryHubBySlug(slug);
  if (!hub) return {};
  const url = `${SITE_CONFIG.url}/${hub.slug}`;
  return {
    title: { absolute: hub.metaTitle },
    description: hub.metaDescription,
    alternates: { canonical: `/${hub.slug}` },
    robots: hub.indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      title: hub.metaTitle,
      description: hub.metaDescription,
      url,
      type: 'website',
    },
  };
}
