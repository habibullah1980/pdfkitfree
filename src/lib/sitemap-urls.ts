import type { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/lib/blog-data';
import { SITE_CONFIG } from '@/lib/site-config';
import { SIZE_TARGETS, VIDEO_SIZE_TARGETS, IMAGE_SIZE_TARGETS } from '@/lib/size-targets';
import { CATEGORY_HUBS } from '@/lib/category-hubs';
import { NDA_TEMPLATE_PAGES } from '@/lib/nda-template-pages';
import { CONTRACT_TEMPLATES } from '@/lib/contract-templates';
import { getAvailableTools, getToolPagePath } from '@/lib/platform-tools';

/**
 * Every indexable URL, built from the tool registry. No `priority` or
 * `changeFrequency` (Google ignores them) and no "today" lastmod: only blog
 * posts carry a real date.
 */
export function buildSitemap(aiEnabled: boolean): MetadataRoute.Sitemap {
  const baseUrl = SITE_CONFIG.url;
  const paths: string[] = [
    '/',
    '/all-tools',
    '/pricing',
    ...CATEGORY_HUBS.filter((h) => h.indexable).map((h) => `/${h.slug}`),
    ...getAvailableTools({ aiEnabled }).map(getToolPagePath),
    ...SIZE_TARGETS.map((t) => `/compress-pdf-to/${t.slug}`),
    ...VIDEO_SIZE_TARGETS.map((t) => `/compress-video-to/${t.slug}`),
    ...IMAGE_SIZE_TARGETS.map((t) => `/compress-image-to/${t.slug}`),
    ...NDA_TEMPLATE_PAGES.map((p) => `/nda-templates/${p.slug}`),
    ...CONTRACT_TEMPLATES.map((t) => `/contract-templates/${t.slug}`),
    '/blog',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
    '/refund-policy',
  ];

  const seen = new Set<string>();
  const pages: MetadataRoute.Sitemap = [];
  for (const p of paths) {
    const url = p === '/' ? baseUrl : `${baseUrl}${p}`;
    if (seen.has(url)) continue;
    seen.add(url);
    pages.push({ url });
  }

  const blogPages = BLOG_POSTS.map((post) => ({ url: `${baseUrl}/blog/${post.slug}`, lastModified: post.updated ?? post.date }));
  return [...pages, ...blogPages];
}
