import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { SITE_CONFIG } from '@/lib/site-config';
import { getAvailableTools, getToolPagePath, getTotalToolCount } from '@/lib/platform-tools';
import { AllToolsDirectory } from './AllToolsDirectory';

const title = 'All Free Online Tools – PDF, Video, Image | PDFKitFree';
const description =
  'Every free PDFKitFree tool in one list: PDF, video, image, QR, developer, text, file sharing and eSign tools. Search by task or filter by category.';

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
    <div className="min-h-screen bg-[#FFFFFF] dark:bg-[#17163A]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AllToolsDirectory
        intro={
          <>
            <Breadcrumbs items={[{ label: 'All tools', href: '/all-tools' }]} />
            <h1 className="-mt-2 font-display text-[32px] font-extrabold leading-[1.06] tracking-tight text-ink sm:text-[46px]">
              All free tools
            </h1>
            <p className="mt-2.5 text-base text-ink-muted sm:text-lg">
              {getTotalToolCount()} free tools for PDFs, video, images, code, text, file sharing and eSign.
            </p>
          </>
        }
      />
    </div>
  );
}
