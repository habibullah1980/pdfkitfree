import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('document-tools');

export default function DocumentToolsHubPage() {
  const hub = getCategoryHubBySlug('document-tools')!;
  return (
    <CategoryHubLayout
      hub={hub}
      upcomingNote="Dedicated browser-side Office and EPUB viewers are scheduled for an upcoming release. Meanwhile, use the cross-linked PDF, Word, Excel, PowerPoint, and NDA tools above."
    />
  );
}
