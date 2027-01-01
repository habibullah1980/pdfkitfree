import { CATEGORY_HUBS } from '@/lib/category-hubs';

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

/** Footer link columns (spec 5.5). Hubs come from the registry; the rest is a short static list. */
export function getFooterColumns(aiEnabled: boolean): FooterColumn[] {
  return [
    {
      title: 'Tools',
      links: [
        ...CATEGORY_HUBS.map((hub) => ({ label: hub.id === 'pdf' ? 'PDF tools' : hub.shortName, href: `/${hub.slug}` })),
        { label: 'eSign & NDA', href: '/nda-esign' },
        ...(aiEnabled ? [{ label: 'AI document assistant', href: '/ai' }] : []),
        { label: 'All tools', href: '/all-tools' },
      ],
    },
    {
      title: 'Popular tasks',
      links: [
        { label: 'Compress PDF to 100 KB', href: '/compress-pdf-to/100kb' },
        { label: 'Compress video to 25 MB', href: '/compress-video-to/25mb' },
        { label: 'Compress image to 50 KB', href: '/compress-image-to/50kb' },
        { label: 'PDF to Word', href: '/tools/pdf-to-word' },
        { label: 'Merge PDF', href: '/tools/merge-pdf' },
        { label: 'Compress PDF', href: '/tools/compress-pdf' },
        { label: 'Extract pages from PDF', href: '/tools/extract-pages' },
        { label: 'HEIC to JPG', href: '/heic-to-jpg' },
        { label: 'Compress image', href: '/compress-image' },
        { label: 'NDA templates', href: '/nda-templates' },
        { label: 'Remove background', href: '/remove-background' },
        { label: 'Resume maker', href: '/resume-maker' },
        { label: 'File sharing between devices', href: '/share-files' },
      ],
    },
    {
      title: 'Company',
      links: [
        { label: 'About', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Pricing', href: '/pricing' },
        { label: 'Contact', href: '/contact' },
      ],
    },
    {
      title: 'Trust',
      links: [
        { label: 'Privacy Policy', href: '/privacy' },
        { label: 'Terms of Service', href: '/terms' },
        { label: 'Refund Policy', href: '/refund-policy' },
        { label: 'Security overview', href: '/about#security' },
        { label: 'Third-party notices', href: '/THIRD_PARTY_NOTICES.txt' },
      ],
    },
  ];
}
