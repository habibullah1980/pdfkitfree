import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';

export function buildM1AToolMetadata(slug: string, title: string, description: string): Metadata {
  const fullTitle = `${title} | PDFKitFree`;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: `/${slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: fullTitle,
      description,
      url: `${SITE_CONFIG.url}/${slug}`,
      type: 'website',
    },
  };
}
