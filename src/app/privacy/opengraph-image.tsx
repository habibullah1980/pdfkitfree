import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Privacy Policy';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Privacy Policy', 'How PDFKitFree handles your files and data.', ['Files', 'Cookies', 'Your choices']);
}
