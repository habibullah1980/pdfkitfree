import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free NDA Generator';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free NDA Generator', 'Create a one-way or mutual NDA and sign it online.', ['Free account', 'Mutual or one-way', 'Sign online']);
}
