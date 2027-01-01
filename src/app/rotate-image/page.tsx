import { Metadata } from 'next';
import { RotateImageTool } from '@/components/tools/RotateImageTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/rotate-image';
const title = 'Rotate or Flip an Image Online Free | PDFKitFree';
const description =
  'Rotate a photo, flip or mirror it, and straighten a crooked horizon for free. JPG, PNG, WebP and HEIC. No sign-up, and your image is not uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['rotate image', 'flip image', 'mirror image', 'rotate photo', 'straighten photo', 'rotate jpg', 'unmirror selfie'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function RotateImagePage() {
  return (
    <SizeLanding
      heading="Rotate and Flip Image"
      intro="Turn a sideways photo, mirror a selfie or level a crooked horizon. See the change at once and save a new copy."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'Rotate and flip image' }]}
      steps={[
        ['Choose an image', 'JPG, PNG, WebP and iPhone HEIC work.'],
        ['Turn or flip it', 'Rotate left or right by 90 degrees, flip it either way, or move the slider to straighten it.'],
        ['Save it', 'Download the new picture in the same file type, or choose JPG, PNG or WebP.'],
      ]}
      advice={{
        heading: 'Why photos show up sideways',
        paragraphs: [
          'Many phones save a photo as the sensor saw it and add a note that says which way is up. Some websites and older programs ignore that note, so the photo appears on its side.',
          'This tool reads the note, turns the picture itself and saves it without the note. The new file looks the same everywhere. If your photo already looks right here but not elsewhere, just save it without turning it.',
          'When you straighten a photo, the corners would be empty, so the edges are trimmed a little. The more you tilt, the more is trimmed.',
        ],
      }}
      faqs={[
        {
          q: 'Is my image uploaded?',
          a: 'No. Everything happens in your browser on your own device.',
        },
        {
          q: 'What is the difference between rotating and flipping?',
          a: 'Rotating turns the picture like a wheel. Flipping shows it as in a mirror, so text reads backwards.',
        },
        {
          q: 'How do I fix a mirrored selfie?',
          a: 'Choose Mirror under Flip. Text in the photo then reads the right way again.',
        },
        {
          q: 'Does rotating lower the quality?',
          a: 'PNG keeps every pixel. JPG and WebP are saved again at high quality, and you normally do not see a difference.',
        },
        {
          q: 'Can I rotate several images at once?',
          a: 'Not yet. This tool does one picture at a time.',
        },
        {
          q: 'How do I rotate a PDF?',
          a: 'Use Rotate PDF. It turns single pages or the whole document.',
        },
      ]}
      othersTitle="Other image tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/tools/rotate-pdf', label: 'Rotate a PDF' }}
    >
      <RotateImageTool />
    </SizeLanding>
  );
}
