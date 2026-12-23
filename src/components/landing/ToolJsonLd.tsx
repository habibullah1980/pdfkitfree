import React from 'react';
import { SITE_CONFIG } from '@/lib/site-config';

export interface Faq {
  q: string;
  a: string;
}

interface Props {
  name: string;
  path: string;
  description: string;
  applicationCategory: string;
  faqs: Faq[];
}

/** WebApplication and FAQPage data. Pass the same FAQ list the page shows. */
export function ToolJsonLd({ name, path, description, applicationCategory, faqs }: Props) {
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url: `${SITE_CONFIG.url}${path}`,
    applicationCategory,
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript. Works in current versions of Chrome, Edge, Firefox and Safari.',
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  };
  const faq = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(app) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faq) }} />
    </>
  );
}
