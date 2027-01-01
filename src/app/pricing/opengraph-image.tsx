import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Plans and Pricing';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Plans and Pricing', 'Every tool is free. Pro is for bigger batches and longer videos.', ['PDF', 'Video', 'Images', 'eSign']);
}
