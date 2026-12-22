import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'About PDFKitFree';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('About PDFKitFree', 'Free tools for PDFs, photos, videos and signatures.', ['PDF', 'Video', 'Images', 'eSign']);
}
