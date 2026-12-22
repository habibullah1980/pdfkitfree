import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Contact PDFKitFree';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Contact PDFKitFree', 'Questions, ideas and feedback are welcome.', ['Support', 'Feedback', 'Ideas']);
}
