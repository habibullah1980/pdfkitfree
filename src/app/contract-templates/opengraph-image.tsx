import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free Contract Templates';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free Contract Templates', 'Contractor, rental and job offer. Download in Word or PDF.', ['Free', 'No account', 'No watermark']);
}
