import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Crop Image';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Crop Image', 'Square, circle, 16:9, passport or exact pixels.');
}
