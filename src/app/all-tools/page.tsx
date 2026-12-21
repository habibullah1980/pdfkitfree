import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SITE_CONFIG } from '@/lib/site-config';
import { getAvailableTools, getToolPagePath, getTotalToolCount } from '@/lib/platform-tools';
import { AllToolsDirectory } from './AllToolsDirectory';

const title = 'All Free Online Tools – PDF, Video, Image | PDFKitFree';
const description =
  'Every free PDFKitFree tool in one list: PDF, video, image, QR, developer, text and eSign tools. Search by task, filter by category and open a tool instantly.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: '/all-tools' },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: `${SITE_CONFIG.url}/all-tools`, type: 'website' },
};

export default function AllToolsPage() {
  const tools = getAvailableTools();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'All free tools',
    description,
    url: `${SITE_CONFIG.url}/all-tools`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: tools.length,
      itemListElement: tools.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: t.navLabel,
        url: `${SITE_CONFIG.url}${getToolPagePath(t)}`,
      })),
    },
  };

  return (
    <div className="min-h-screen bg-white py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'All tools', href: '/all-tools' }]} />
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">All free tools</h1>
        <p className="mt-3 text-base text-ink-muted sm:text-lg">
          {getTotalToolCount()} free tools for PDFs, video, images, code, text and eSign. They run in your browser.
        </p>
        <AllToolsDirectory />
      </div>
    </div>
  );
}
