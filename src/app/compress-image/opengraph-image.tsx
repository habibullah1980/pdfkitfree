import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Compress Image';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Compress Image', 'JPG, PNG, WebP and HEIC. Up to 50 at once, in your browser.');
}
