import { ogCard, OG_SIZE } from '@/lib/og-card';
import { getM1ASeo } from '@/lib/m1a-seo';

export const runtime = 'edge';
export const alt = getM1ASeo('invoice-generator').h1;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard(getM1ASeo('invoice-generator').h1, 'Free, runs in your browser. Nothing is uploaded.');
}
