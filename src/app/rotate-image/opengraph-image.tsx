import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Rotate and Flip Image';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Rotate and Flip Image', 'Turn, mirror and straighten photos in your browser.');
}
