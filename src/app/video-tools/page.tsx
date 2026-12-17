import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('video-tools');

export default function VideoToolsHubPage() {
  const hub = getCategoryHubBySlug('video-tools')!;
  return <CategoryHubLayout hub={hub} />;
}
