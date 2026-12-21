import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free Developer Tools';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free Developer Tools', 'JSON, JWT, UUID, diff, hashes and more in your browser.');
}
