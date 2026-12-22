import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free Video Compressor';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free Video Compressor', 'Shrink MP4, MOV and WebM videos for email and chat.', ['Free', 'No sign-up', 'No watermark']);
}
