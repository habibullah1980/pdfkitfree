import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Resume Maker';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Resume Maker', 'Three designs, a live preview and a free PDF.');
}
