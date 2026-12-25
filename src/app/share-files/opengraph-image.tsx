import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Share Files Between Devices';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Share Files Between Devices', 'Straight from one browser to the other, with a code or QR.');
}
