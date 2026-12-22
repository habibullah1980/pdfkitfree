import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'PDFKitFree Blog';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('PDFKitFree Blog', 'Guides for PDFs, photos, videos and electronic signatures.', ['PDF', 'Video', 'Images', 'eSign']);
}
