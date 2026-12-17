import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('data-tools');

export default function DataToolsHubPage() {
  const hub = getCategoryHubBySlug('data-tools')!;
  return <CategoryHubLayout hub={hub} />;
}
