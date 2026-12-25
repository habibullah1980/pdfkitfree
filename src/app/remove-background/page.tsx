import { Metadata } from 'next';
import { RemoveBackgroundTool } from '@/components/tools/RemoveBackgroundTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/remove-background';
const title = 'Remove Image Background Free, No Upload | PDFKitFree';
const description =
  'Remove the background from a photo for free. Get a transparent PNG or a new colour, fix the edges by hand and download. No sign-up, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['remove background', 'background remover', 'remove image background', 'transparent background', 'transparent png', 'cut out image'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function RemoveBackgroundPage() {
  return (
    <SizeLanding
      heading="Remove Background"
      intro="Cut a person, animal or product out of a photo. Save it as a transparent PNG, or put a plain colour behind it. The work is done in your browser, so the photo is never uploaded."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'Remove background' }]}
      steps={[
        ['Choose a photo', 'JPG, PNG, WebP and iPhone HEIC work. The subject is found by itself, usually within a few seconds.'],
        ['Check the edges', 'Something missing or left over? Paint with the brush to erase it or bring it back.'],
        ['Pick a background and save', 'Keep it transparent, or choose white, black, grey, blue or your own colour. Save as PNG or JPG.'],
      ]}
      advice={{
        heading: 'How to get a clean cut-out',
        paragraphs: [
          'It works best when the subject is sharp and stands out from what is behind it. People, pets, cars and products on a table are easy. Fine hair, glass and a white shirt on a white wall are hard.',
          'Openings can be missed, such as the space inside a pair of headphones or under a bent arm. Choose Erase, make the brush small and paint over that part.',
          'Use PNG when you want to place the subject on another picture, because JPG cannot be transparent. For a shop listing or an ID photo, choose white and save it as JPG.',
        ],
      }}
      faqs={[
        {
          q: 'Is my photo uploaded?',
          a: 'No. Everything happens in your browser on your own device.',
        },
        {
          q: 'Why does the first picture take longer?',
          a: 'Your browser first downloads the tool that finds the subject, about 9 MB. After that it is normally kept, and the next pictures are quicker.',
        },
        {
          q: 'Is the full size kept?',
          a: 'Yes, up to 16 megapixels. Larger pictures are made smaller to fit, because many phones cannot handle more in a browser. There is no lower quality for free users.',
        },
        {
          q: 'Can I put a different photo behind the subject?',
          a: 'Not in this tool. Save a transparent PNG and place it on your picture in any design program.',
        },
        {
          q: 'Can I make a white background for a passport photo?',
          a: 'Yes. Choose white, save it and then crop it with our crop tool, which has a 35 by 45 mm shape. Check the rules of your country first, because some do not accept edited photos.',
        },
        {
          q: 'Does it work on a phone?',
          a: 'Yes, in current versions of Chrome, Firefox and Edge, and in Safari 16.4 or newer. A computer is faster.',
        },
        {
          q: 'Is there a watermark or a limit?',
          a: 'No. There is no watermark, no account and no daily limit.',
        },
      ]}
      othersTitle="Other image tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/crop-image', label: 'Crop the result' }}
    >
      <RemoveBackgroundTool />
    </SizeLanding>
  );
}
