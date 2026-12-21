import { Metadata } from 'next';
import HomePageClient from './page-client';

export const metadata: Metadata = {
  title: { absolute: 'Free Online PDF Tools: Merge, Compress & Sign | PDFKitFree' },
  description:
    'Free PDF tools that run in your browser: merge, compress, split, sign, convert to Word, OCR and more, plus video and image tools. Nothing is uploaded.',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: 'Free Online PDF Tools: Merge, Compress & Sign | PDFKitFree',
    description:
      'Free PDF tools that run in your browser: merge, compress, split, sign, convert to Word, OCR and more, plus video and image tools. Nothing is uploaded.',
    url: 'https://www.pdfkitfree.online',
    siteName: 'PDFKitFree',
    type: 'website',
  },
};

export default function HomePage() {
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'PDFKitFree',
    alternateName: ['pdfkitfree', 'PDFKit Free', 'PDF Kit Free'],
    url: 'https://www.pdfkitfree.online',
    description:
      'Free PDF tools that run in your browser: merge, compress, sign, convert and OCR without uploading files.',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.pdfkitfree.online/all-tools?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'PDFKitFree',
    url: 'https://www.pdfkitfree.online',
    logo: 'https://www.pdfkitfree.online/logo.png',
    sameAs: [],
  };

  const videoSchema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: 'PDFKitFree in 37 seconds',
    description:
      'A short screen recording of PDFKitFree: compressing a PDF, merging files, signing a document and shrinking a photo under 50 KB.',
    thumbnailUrl: 'https://www.pdfkitfree.online/videos/pdfkitfree-demo-poster.jpg',
    contentUrl: 'https://www.pdfkitfree.online/videos/pdfkitfree-demo.mp4',
    uploadDate: '2026-11-26',
    duration: 'PT37S',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(videoSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <HomePageClient />
    </>
  );
}
