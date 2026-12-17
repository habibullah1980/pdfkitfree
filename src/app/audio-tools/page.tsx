import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('audio-tools');

export default function AudioToolsHubPage() {
  const hub = getCategoryHubBySlug('audio-tools')!;
  return (
    <CategoryHubLayout
      hub={hub}
      upcomingNote="Dedicated browser-side audio cutters, joiners, and format converters are scheduled for an upcoming release."
    />
  );
}
