import { Code2, FileSignature, FileText, Image as ImageIcon, MonitorSmartphone, Type, Video, type LucideIcon } from 'lucide-react';
import type { NavCategoryId } from '@/lib/platform-tools';

export interface NavCategory {
  id: NavCategoryId;
  /** Menu label, e.g. 'Developer & data'. */
  label: string;
  /** Hub page (none for file sharing and eSign). */
  hubHref?: string;
  /** Hub H1. */
  hubTitle?: string;
  /** One line shown in the Tools pane. */
  blurb: string;
  /** Group order within the category. */
  groups: string[];
  icon: LucideIcon;
  /** Solid 26 px category chip (the only coloured element in the menus). */
  chipClass: string;
  /** Soft pill used for the hub badge, light and dark. */
  badgeClass: string;
  /** Card tint used for every tool card on this category's hub. */
  cardTintClass: string;
}

export const NAV_CATEGORIES: NavCategory[] = [
  {
    id: 'pdf',
    label: 'PDF',
    hubHref: '/tools',
    hubTitle: 'PDF Tools',
    blurb: 'Organize, compress, convert, edit and protect PDFs.',
    groups: ['Organize', 'Compress & repair', 'Convert to PDF', 'Convert from PDF', 'Edit', 'Security', 'OCR, extract & compare'],
    icon: FileText,
    chipClass: 'bg-[#4B3FE4] text-white',
    badgeClass: 'bg-[#EEEDFF] text-[#3326C4] dark:bg-white/10 dark:text-[#CFCBFF]',
    cardTintClass: 'bg-[#EEEDFF] hover:bg-[#E4E2FF] dark:bg-[#211E4A] dark:hover:bg-[#28245A]',
  },
  {
    id: 'share',
    label: 'File sharing',
    blurb: 'Send files from one device to another.',
    groups: ['Share'],
    icon: MonitorSmartphone,
    chipClass: 'bg-[#0369A1] text-white',
    badgeClass: 'bg-[#E0F2FE] text-[#075985] dark:bg-white/10 dark:text-[#BAE6FD]',
    cardTintClass: 'bg-[#E0F2FE] hover:bg-[#D0EBFD] dark:bg-[#14283A] dark:hover:bg-[#183046]',
  },
  {
    id: 'video',
    label: 'Video & audio',
    hubHref: '/video-tools',
    hubTitle: 'Video & audio tools',
    blurb: 'Compress clips, pull out audio, convert sound files and GIFs.',
    groups: ['Video', 'Audio'],
    icon: Video,
    chipClass: 'bg-[#C2410C] text-white',
    badgeClass: 'bg-[#FFE6DD] text-[#9A3412] dark:bg-white/10 dark:text-[#FFC9B5]',
    cardTintClass: 'bg-[#FFE6DD] hover:bg-[#FFDACD] dark:bg-[#2D1E2A] dark:hover:bg-[#372432]',
  },
  {
    id: 'image',
    label: 'Image & QR',
    hubHref: '/image-tools',
    hubTitle: 'Image & QR tools',
    blurb: 'Remove backgrounds, read text, convert, crop, resize and compress.',
    groups: ['Convert', 'Edit', 'Create'],
    icon: ImageIcon,
    chipClass: 'bg-[#047857] text-white',
    badgeClass: 'bg-[#DDF6EC] text-[#065F46] dark:bg-white/10 dark:text-[#A7F3D0]',
    cardTintClass: 'bg-[#DDF6EC] hover:bg-[#CFF2E3] dark:bg-[#132E2E] dark:hover:bg-[#173838]',
  },
  {
    id: 'developer',
    label: 'Developer & data',
    hubHref: '/developer-tools',
    hubTitle: 'Developer & data tools',
    blurb: 'Format and convert JSON, CSV and code; decode, hash and generate.',
    groups: ['Code', 'Data'],
    icon: Code2,
    chipClass: 'bg-[#3730A3] text-white',
    badgeClass: 'bg-[#E2E8FF] text-[#3730A3] dark:bg-white/10 dark:text-[#C7CCFF]',
    cardTintClass: 'bg-[#E2E8FF] hover:bg-[#D6DFFF] dark:bg-[#1B2347] dark:hover:bg-[#212B56]',
  },
  {
    id: 'text',
    label: 'Text & docs',
    hubHref: '/text-tools',
    hubTitle: 'Text & document tools',
    blurb: 'Make a resume or invoice, count words, turn text into PDF or Word.',
    groups: ['Write', 'Convert', 'Business'],
    icon: Type,
    chipClass: 'bg-[#6D28D9] text-white',
    badgeClass: 'bg-[#F1E9FF] text-[#5B21B6] dark:bg-white/10 dark:text-[#DDD0FF]',
    cardTintClass: 'bg-[#F1E9FF] hover:bg-[#E8DCFF] dark:bg-[#261D47] dark:hover:bg-[#2E2356]',
  },
  {
    id: 'esign',
    label: 'eSign',
    blurb: 'Sign PDFs and NDAs online.',
    groups: ['eSign'],
    icon: FileSignature,
    chipClass: 'bg-[#B45309] text-white',
    badgeClass: 'bg-[#FFF1CC] text-[#92400E] dark:bg-white/10 dark:text-[#FDE68A]',
    cardTintClass: 'bg-[#FFF1CC] hover:bg-[#FFE9B3] dark:bg-[#2C2720] dark:hover:bg-[#363026]',
  },
];

/** The five tool categories, in menu order. File sharing and eSign have their own place in the header. */
export const TOOL_CATEGORIES_NAV: NavCategory[] = NAV_CATEGORIES.filter((c) => c.id !== 'esign' && c.id !== 'share');

export function getNavCategory(id: NavCategoryId): NavCategory {
  const cat = NAV_CATEGORIES.find((c) => c.id === id);
  if (!cat) throw new Error(`Unknown nav category ${id}`);
  return cat;
}

export interface EsignMenuItem {
  label: string;
  description: string;
  href: string;
}

/** The eSign menu (spec 4.5). Sign PDF is the PDF tool's own entry. */
export const ESIGN_MENU: EsignMenuItem[] = [
  { label: 'Sign a PDF', description: 'Draw, type or upload your signature.', href: '/tools/sign-pdf' },
  { label: 'Create an NDA', description: 'Mutual, one-way or employee. Fill in a form.', href: '/nda-esign?tab=generate' },
  { label: 'NDA templates', description: 'Download in Word or PDF, no account needed.', href: '/nda-templates' },
  { label: 'Contract templates', description: 'Contractor, rental and job offer letters.', href: '/contract-templates' },
  { label: 'Upload & sign an NDA', description: 'Sign an NDA or contract you already have.', href: '/nda-generator' },
];

/** Routes that light up the eSign menu button. */
export const ESIGN_ACTIVE_PATHS = ['/tools/sign-pdf', '/nda-esign', '/nda-generator', '/nda-templates', '/contract-templates'];

/** URL fragment for a group heading on a hub page, e.g. 'Organise & edit' -> 'organise-edit'. */
export function groupAnchor(group: string): string {
  return group.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
