const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.pdfkitfree.online').replace(/\/+$/, '');
const appDomain = process.env.NEXT_PUBLIC_DOMAIN || appUrl.replace(/^https?:\/\//, '');

export const SITE_CONFIG = {
  name: 'pdfkitfree',
  domain: appDomain,
  url: appUrl,
  description:
    'Free PDF, video, image, developer and text tools that run in your browser. No sign-up, no watermark, nothing uploaded.',
  ogImage: `${appUrl}/opengraph-image`,
  creator: '@pdfkitfree',
};
