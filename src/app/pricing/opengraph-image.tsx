import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Plans and Pricing';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Plans and Pricing', 'Start free. Compare the Free, Pro and Business plans.', ['PDF', 'Video', 'Images', 'eSign']);
}
