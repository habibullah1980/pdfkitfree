import { ogCard, OG_SIZE } from '@/lib/og-card';
import { getContractTemplate } from '@/lib/contract-templates';

export const runtime = 'edge';
export const alt = 'Free contract template';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image({ params }: { params: { slug: string } }) {
  const page = getContractTemplate(params.slug);
  return ogCard(page?.h1 ?? 'Free Contract Template', page?.summary ?? 'Download in Word or PDF.', ['Free', 'No account', 'Word and PDF']);
}
