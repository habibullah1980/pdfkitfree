import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Sign an NDA Online';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Sign an NDA Online', 'Upload your NDA, add your signature and download it.');
}
