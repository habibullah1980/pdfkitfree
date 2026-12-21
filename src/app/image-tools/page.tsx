import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('image-tools');

export default function ImageToolsHubPage() {
  const hub = getCategoryHubBySlug('image-tools')!;
  return <CategoryHubLayout hub={hub} />;
}
