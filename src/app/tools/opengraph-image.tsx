import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free PDF Tools';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free PDF Tools', 'Merge, compress, convert, edit and sign PDFs in your browser.');
}
