import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('developer-tools');

export default function DeveloperToolsHubPage() {
  const hub = getCategoryHubBySlug('developer-tools')!;
  return <CategoryHubLayout hub={hub} />;
}
