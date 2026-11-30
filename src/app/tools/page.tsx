import { Metadata } from 'next';
import { ToolCard } from '@/components/ToolCard';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { TOOL_CLUSTERS, getToolsByCluster } from '@/lib/tool-clusters';

export const metadata: Metadata = {
  title: { absolute: 'Free Online PDF Tools & Utilities | PDFKitFree' },
  description:
    'Browse our comprehensive suite of 38 client-side PDF utilities. Convert, edit, organize, protect, optimize, and sign documents securely in your browser.',
  alternates: {
    canonical: '/tools',
  },
  openGraph: {
    title: 'Free Online PDF Tools & Utilities | PDFKitFree',
    description: 'Explore the fast, private suite of 38 PDF tools and digital document workflows.',
    url: 'https://www.pdfkitfree.online/tools',
    type: 'website',
  },
};

export default function ToolsDirectoryPage() {
  const clusteredTools = getToolsByCluster();

  return (
    <div className="py-12 bg-white min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ label: 'PDF Tools' }]} />

        <div className="max-w-3xl mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
            PDF Tools & Document Utilities
          </h1>
          <p className="mt-3 text-base text-slate-600">
            A comprehensive catalog of 38 browser-powered tools designed to manage, secure, convert, extract, and sign PDF files with complete client-side data privacy.
          </p>
        </div>

        {/* Quick Category Navigation Anchor Bar */}
        <nav aria-label="PDF tool categories" className="mb-12 flex flex-wrap gap-2 pb-4 border-b border-slate-200">
          {TOOL_CLUSTERS.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="inline-flex items-center rounded-full bg-slate-100 hover:bg-brand-50 hover:text-brand-700 px-4 py-2 text-sm font-semibold text-slate-700 transition"
            >
              {c.name}
            </a>
          ))}
        </nav>

        <div className="space-y-16">
          {clusteredTools.map(({ cluster, tools }) => {
            if (tools.length === 0) return null;

            return (
              <section key={cluster.id} className="scroll-mt-16" id={cluster.id}>
                <div className="border-b border-slate-200 pb-4 mb-6">
                  <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                    {cluster.name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {cluster.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((tool) => (
                    <ToolCard key={tool.id} tool={tool} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
