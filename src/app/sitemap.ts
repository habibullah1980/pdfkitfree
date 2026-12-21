import { MetadataRoute } from 'next';
import { buildSitemap } from '@/lib/sitemap-urls';
import { isAiEnabled } from '@/lib/ai-enabled';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemap(isAiEnabled());
}
