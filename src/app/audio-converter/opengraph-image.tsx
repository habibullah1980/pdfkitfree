import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Audio Converter';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Audio Converter', 'MP3, WAV and OGG, converted in your browser.');
}
