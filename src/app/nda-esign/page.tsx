import { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import NdaEsignClient from './page-client';

export const metadata: Metadata = {
  title: { absolute: 'Free NDA Generator & Template – Create, eSign | PDFKitFree' },
  description:
    'Free NDA generator: create a one-way or mutual NDA from a template and sign it online, or upload an existing NDA to eSign. Free account required.',
  alternates: {
    canonical: '/nda-esign',
  },
  openGraph: {
    title: 'Free NDA Generator & Template – Create, eSign | PDFKitFree',
    description:
      'Create a one-way or mutual NDA from a free template and sign it online.',
    url: `${SITE_CONFIG.url}/nda-esign`,
    type: 'website',
  },
};

export default function NdaEsignPage() {
  return <NdaEsignClient />;
}
