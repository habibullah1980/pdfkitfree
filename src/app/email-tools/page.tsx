import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('email-tools');

export default function EmailToolsHubPage() {
  const hub = getCategoryHubBySlug('email-tools')!;
  return (
    <CategoryHubLayout
      hub={hub}
      upcomingNote="Browser-side EML/MSG viewers and email header analyzers are scheduled for an upcoming release."
    />
  );
}
