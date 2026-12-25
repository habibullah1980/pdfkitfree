import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Remove Background';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Remove Background', 'Transparent PNG or a new colour. Nothing is uploaded.');
}
