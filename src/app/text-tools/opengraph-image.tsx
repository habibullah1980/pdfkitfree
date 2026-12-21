import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Free Text Tools';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Free Text Tools', 'Word counts, Markdown, HTML to Markdown and invoices.');
}
