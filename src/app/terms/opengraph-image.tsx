import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Terms of Service';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Terms of Service', 'The rules for using PDFKitFree.', ['Use', 'Accounts', 'Your rights']);
}
