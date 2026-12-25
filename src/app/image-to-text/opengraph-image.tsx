import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Image to Text';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Image to Text', 'Copy text from photos and screenshots. 14 languages.');
}
