import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'GIF to MP4 Converter';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('GIF to MP4 Converter', 'Turn animated GIFs into small MP4 videos.');
}
