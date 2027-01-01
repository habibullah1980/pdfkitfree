import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Compress GIF';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Compress GIF', 'Make animated GIFs smaller in your browser.');
}
