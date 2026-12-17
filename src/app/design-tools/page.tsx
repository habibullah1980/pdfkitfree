import { CategoryHubLayout } from '@/components/CategoryHubLayout';
import { buildHubMetadata, getCategoryHubBySlug } from '@/lib/category-hubs';

export const metadata = buildHubMetadata('design-tools');

export default function DesignToolsHubPage() {
  const hub = getCategoryHubBySlug('design-tools')!;
  return (
    <CategoryHubLayout
      hub={hub}
      upcomingNote="Additional design utilities (SVG Optimizer, Barcode Generator, and Image Watermark) are scheduled for an upcoming release."
    />
  );
}
