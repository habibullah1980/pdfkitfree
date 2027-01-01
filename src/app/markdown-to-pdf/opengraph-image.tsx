import { ogCard, OG_SIZE } from '@/lib/og-card';

export const runtime = 'edge';
export const alt = 'Markdown to PDF';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogCard('Markdown to PDF', 'Headings, tables, code and task lists, kept in the PDF.');
}
