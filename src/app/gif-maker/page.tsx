import { Metadata } from 'next';
import { GifMakerTool } from '@/components/tools/GifMakerTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/gif-maker';
const title = 'GIF Maker: Images to Animated GIF, Free | PDFKitFree';
const description =
  'Make an animated GIF from photos and pictures. Set the order, speed, size and background. Free, no watermark, no sign-up, and nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['gif maker', 'image to gif', 'images to gif', 'jpg to gif', 'png to gif', 'make a gif', 'animated gif maker', 'photo to gif'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function GifMakerPage() {
  return (
    <SizeLanding
      heading="GIF Maker"
      intro="Turn your photos, drawings or screenshots into one moving GIF. Put them in order, choose the speed and download. No watermark."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'GIF Maker' }]}
      steps={[
        ['Add your pictures', 'Choose 2 to 60 JPG, PNG, WebP or HEIC files.'],
        ['Set the order and speed', 'Move pictures with the arrows, and choose how long each one shows.'],
        ['Make and download', 'Watch the GIF on the page, then save it.'],
      ]}
      advice={[
        {
          heading: 'Settings that work well',
          paragraphs: [
            'For a slideshow, use 1 to 2 seconds per picture. For a stop-motion film or a drawing that moves, use 0.1 or 0.2 seconds and many pictures with small changes.',
            '480 px is wide enough for chats and most web pages. A wider GIF grows quickly: twice the width is about four times the file size.',
          ],
        },
        {
          heading: 'Pictures of different shapes',
          paragraphs: [
            'The first picture decides the shape of the GIF. With Show whole, the others get a border in the colour you choose. With Fill and crop, they cover the full picture and the edges are cut off.',
            'GIF can show 256 colours per picture, so photos with skies or soft shadows look a little grainy. Drawings, logos and screenshots stay sharp.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Are my pictures uploaded?',
          a: 'No. The GIF is made in your browser on your own device.',
        },
        {
          q: 'Is there a watermark?',
          a: 'No. The GIF contains only your pictures.',
        },
        {
          q: 'Can I make a GIF from a video?',
          a: 'Yes, with our Video to GIF tool. Choose up to 20 seconds of a clip there.',
        },
        {
          q: 'Can I keep a transparent background?',
          a: 'Not in this tool. See-through parts get the background colour you choose.',
        },
        {
          q: 'My GIF is too big. What can I do?',
          a: 'Choose a smaller width or use fewer pictures. You can also send the finished GIF through Compress GIF.',
        },
      ]}
      othersTitle="More free tools"
      others={otherImageTools(PATH)}
    >
      <GifMakerTool />
    </SizeLanding>
  );
}
