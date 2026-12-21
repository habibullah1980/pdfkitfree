import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('text-tools');

export default function TextToolsHubPage() {
  const hub = getCategoryHubBySlug('text-tools')!;
  return <CategoryHubLayout hub={hub} />;
}
