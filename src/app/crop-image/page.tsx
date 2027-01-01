import { Metadata } from 'next';
import { CropImageTool } from '@/components/tools/CropImageTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/crop-image';
const title = 'Crop Image Online Free: Square, Circle | PDFKitFree';
const description =
  'Crop a photo for free to any size, a square, a circle, 16:9 or passport shape. Works with JPG, PNG, WebP and HEIC. No sign-up, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['crop image', 'crop photo', 'circle crop', 'crop picture online', 'crop jpg', 'square crop', 'passport photo crop'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function CropImagePage() {
  return (
    <SizeLanding
      heading="Crop Image"
      intro="Drag the box over the part you want to keep. Crop freely, to a fixed shape such as a square or 16:9, into a circle, or to exact pixels."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'Crop image' }]}
      steps={[
        ['Choose an image', 'JPG, PNG, WebP and iPhone HEIC work.'],
        ['Set the crop', 'Drag the corners or the box, pick a shape, or type the exact width and height.'],
        ['Save it', 'Keep the file type of the original or choose JPG, PNG or WebP.'],
      ]}
      advice={{
        heading: 'Which shape should you pick?',
        paragraphs: [
          'For a profile picture, choose Square or Circle. Most apps cut a round picture out of a square one themselves, so Square is usually enough. Circle gives a PNG with clear corners, which is useful for a website, a logo or a signature.',
          'For Instagram posts use 4:5 or Square, for stories and reels 9:16, and for YouTube covers and slides 16:9.',
          'The passport shape is 35 by 45 mm, as used in the UK, the EU, India and many other countries. The United States uses 2 by 2 inches, so choose Square there. The tool sets the shape only and does not check the other photo rules.',
        ],
      }}
      faqs={[
        {
          q: 'Is my image uploaded?',
          a: 'No. Everything happens in your browser on your own device.',
        },
        {
          q: 'Does cropping lower the quality?',
          a: 'The part you keep has the same pixels as before. JPG and WebP files are saved again at high quality, and PNG keeps every pixel.',
        },
        {
          q: 'How do I crop to exact pixels?',
          a: 'Type the width and height in the boxes. If you need a picture of 1080 by 1080 pixels from a bigger area, crop to a square first and then use Resize Image.',
        },
        {
          q: 'How do I crop a picture into a circle?',
          a: 'Choose Circle, move it over the face or object and save. The file is a PNG with transparent corners.',
        },
        {
          q: 'Can I use the keyboard?',
          a: 'Yes. Select the crop box and move it with the arrow keys. Hold Shift for bigger steps, or type the numbers in the boxes.',
        },
        {
          q: 'Is the location in my photo removed?',
          a: 'Yes. The saved file has only the picture, without location or camera details.',
        },
      ]}
      othersTitle="Other image tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/resize-image', label: 'Resize to exact pixels' }}
    >
      <CropImageTool />
    </SizeLanding>
  );
}
