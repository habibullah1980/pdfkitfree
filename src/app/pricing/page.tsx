import { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import PricingClient from './page-client';

export const metadata: Metadata = {
  title: { absolute: 'Pricing Plans - Free & Pro PDF Tools | PDFKitFree' },
  description:
    'Every PDFKitFree tool is free. Pro raises the limits for photo, audio and picture batches and longer videos, from $4.99 a month or $39.99 a year.',
  alternates: {
    canonical: '/pricing',
  },
  openGraph: {
    title: 'Pricing Plans - Free & Pro PDF Tools | PDFKitFree',
    description:
      'Every tool is free. Pro is for bigger batches of photos and audio, and longer videos.',
    url: `${SITE_CONFIG.url}/pricing`,
    type: 'website',
  },
};

export default function PricingPage() {
  return <PricingClient />;
}
