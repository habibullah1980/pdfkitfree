import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free Image Tools';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free Image Tools', 'HEIC to JPG, resize, compress and QR codes in your browser.');
}
