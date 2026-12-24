import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free NDA Templates';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free NDA Templates', 'Mutual, one-way and employee. Download in Word or PDF.', ['Free', 'No account', 'No watermark']);
}
