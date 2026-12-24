import { ogCard, OG_SIZE } from '@/lib/og-card';
import { getNdaTemplatePage } from '@/lib/nda-template-pages';

export const runtime = 'edge';
export const alt = 'Free NDA template';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image({ params }: { params: { slug: string } }) {
  const page = getNdaTemplatePage(params.slug);
  return ogCard(page?.h1 ?? 'Free NDA Template', page?.summary ?? 'Download in Word or PDF.', ['Free', 'No account', 'Word and PDF']);
}
