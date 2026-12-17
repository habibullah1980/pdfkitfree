import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { getPrimaryToolsForCategory, type PlatformCategoryId } from '@/lib/platform-tools';

export interface CategoryHubConfig {
  id: PlatformCategoryId;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  metaTitle: string;
  metaDescription: string;
  tintClass: string;
}

export interface CategoryHubDefinition extends CategoryHubConfig {
  /** Computed directly from platform-tools.ts (>= 3 primary tools). */
  indexable: boolean;
  primaryToolCount: number;
}

const HUB_CONFIGS: CategoryHubConfig[] = [
  {
    id: 'pdf',
    slug: 'tools',
    name: 'PDF Tools',
    shortName: 'PDF',
    description: '38 fast, browser-side PDF utilities to merge, split, compress, convert, edit, OCR, and sign PDFs.',
    metaTitle: 'Free Online PDF Tools & Utilities | PDFKitFree',
    metaDescription: 'Browse our comprehensive suite of 38 client-side PDF utilities.',
    tintClass: 'bg-[#EEEDFF] text-[#4B3FE4]',
  },
  {
    id: 'video',
    slug: 'video-tools',
    name: 'Online Video Tools',
    shortName: 'Video',
    description: 'Compress MP4/MOV/WebM videos, extract MP3 audio, and turn clips into looping GIFs directly in your browser.',
    metaTitle: 'Free Online Video Tools — Compress, MP3 & GIF | PDFKitFree',
    metaDescription: 'Compress videos, extract MP3 audio, and create animated GIFs privately in your browser with zero uploads.',
    tintClass: 'bg-[#FFE6DD] text-[#C2410C]',
  },
  {
    id: 'image',
    slug: 'image-tools',
    name: 'Online Photo & Image Tools',
    shortName: 'Image',
    description: 'Convert iPhone HEIC photos to JPG or PNG, resize images to exact pixels, and hit target KB sizes.',
    metaTitle: 'Free Online Image & Photo Tools — HEIC, Resize & Compress | PDFKitFree',
    metaDescription: 'Convert HEIC to JPG/PNG, resize photos, and compress images in your browser with zero server uploads.',
    tintClass: 'bg-[#DDF6EC] text-[#047857]',
  },
  {
    id: 'developer',
    slug: 'developer-tools',
    name: 'Online Developer & Code Tools',
    shortName: 'Developer',
    description: 'Format code with Prettier, diff text/JSON, decode JWTs locally, generate UUIDs, hash files, and explain cron.',
    metaTitle: 'Free Online Developer & Code Tools | PDFKitFree',
    metaDescription: 'Browser-side Prettier code formatter, diff checker, JWT decoder, UUID generator, streaming file hash, and cron explainer.',
    tintClass: 'bg-[#E2E8FF] text-[#3730A3]',
  },
  {
    id: 'data',
    slug: 'data-tools',
    name: 'Online Data, JSON & CSV Tools',
    shortName: 'Data',
    description: 'Format and validate JSON, convert JSON/YAML/XML, filter large CSVs, and convert units or number bases.',
    metaTitle: 'Free Online Data, JSON & CSV Tools | PDFKitFree',
    metaDescription: 'Format JSON, convert JSON/YAML/XML, inspect CSV files, and convert units or number bases 100% client-side.',
    tintClass: 'bg-[#FFF1CC] text-[#B45309]',
  },
  {
    id: 'text',
    slug: 'text-tools',
    name: 'Online Text, Markdown & Writing Tools',
    shortName: 'Text',
    description: 'Count words, transform text, edit Markdown, convert HTML to Markdown, export .docx, and build PDF invoices.',
    metaTitle: 'Free Online Text, Markdown & Writing Tools | PDFKitFree',
    metaDescription: 'Word counter, Markdown editor, HTML to Markdown, Markdown to Word (.docx), and PDF invoice generator in your browser.',
    tintClass: 'bg-[#F1E9FF] text-[#6D28D9]',
  },
  {
    id: 'document',
    slug: 'document-tools',
    name: 'Office & Document Tools',
    shortName: 'Documents',
    description: 'Explore Office-to-PDF converters, NDA workflows, and upcoming dedicated document viewers.',
    metaTitle: 'Office & Document Tools | PDFKitFree',
    metaDescription: 'Convert Word, Excel, and PowerPoint files with PDF, generate NDAs, and explore upcoming document utilities.',
    tintClass: 'bg-[#E0F2FE] text-[#0369A1]',
  },
  {
    id: 'design',
    slug: 'design-tools',
    name: 'Design, QR & Diagram Tools',
    shortName: 'Design',
    description: 'Generate custom QR codes for links, Wi-Fi, and contacts, with more design utilities coming soon.',
    metaTitle: 'Design & QR Code Tools | PDFKitFree',
    metaDescription: 'Create custom QR codes in your browser and explore upcoming SVG and design tools.',
    tintClass: 'bg-[#FCE7F3] text-[#BE185D]',
  },
  {
    id: 'audio',
    slug: 'audio-tools',
    name: 'Online Audio Tools',
    shortName: 'Audio',
    description: 'Extract MP3 audio from video files in your browser, with dedicated audio tools scheduled for M3.',
    metaTitle: 'Online Audio Tools | PDFKitFree',
    metaDescription: 'Extract MP3 audio from videos locally in your browser.',
    tintClass: 'bg-[#ECFCCB] text-[#3F6212]',
  },
  {
    id: 'email',
    slug: 'email-tools',
    name: 'Email & Message Utilities',
    shortName: 'Email',
    description: 'Upcoming browser-side email and message inspection tools scheduled for future milestones.',
    metaTitle: 'Email & Message Utilities | PDFKitFree',
    metaDescription: 'Upcoming privacy-first browser utilities for email and message inspection.',
    tintClass: 'bg-[#F1F5F9] text-[#334155]',
  },
];

export const CATEGORY_HUBS: CategoryHubDefinition[] = HUB_CONFIGS.map((hub) => {
  const primaryToolCount = getPrimaryToolsForCategory(hub.id).length;
  return {
    ...hub,
    primaryToolCount,
    indexable: primaryToolCount >= 3,
  };
});

export function getCategoryHubBySlug(slug: string): CategoryHubDefinition | undefined {
  return CATEGORY_HUBS.find((h) => h.slug === slug);
}

export function getCategoryHubById(id: PlatformCategoryId): CategoryHubDefinition | undefined {
  return CATEGORY_HUBS.find((h) => h.id === id);
}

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
