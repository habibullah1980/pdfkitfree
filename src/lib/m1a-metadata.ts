import type { Metadata } from 'next';
import { getM1ASeo } from '@/lib/m1a-seo';
import { SITE_CONFIG } from '@/lib/site-config';

/** Page metadata for an M1-A browser tool, from the copy in m1a-seo. */
export function buildM1AToolMetadata(slug: string): Metadata {
  const { title, description } = getM1ASeo(slug);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/${slug}` },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_CONFIG.url}/${slug}`,
      type: 'website',
    },
    twitter: { card: 'summary_large_image', title, description },
  };
}
