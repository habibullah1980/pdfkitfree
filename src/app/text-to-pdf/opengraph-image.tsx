import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Text to PDF';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Text to PDF', 'Paste text or open a TXT file and download a clean PDF.');
}
