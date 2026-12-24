import { Metadata } from 'next';
import { CompressImageTool } from '@/components/tools/CompressImageTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';
import { IMAGE_SIZE_TARGETS } from '@/lib/size-targets';

const PATH = '/compress-image';
const title = 'Compress Image Online Free: JPG, PNG, WebP | PDFKitFree';
const description =
  'Compress JPG, PNG, WebP and iPhone HEIC images for free. Shrink up to 50 photos at once, compare sizes and download. No sign-up, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['compress image', 'image compressor', 'compress jpg', 'compress png', 'reduce image size', 'photo compressor'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function CompressImagePage() {
  return (
    <SizeLanding
      heading="Compress Image"
      intro="Make JPG, PNG, WebP and iPhone HEIC pictures smaller, up to 50 at a time. Pick how small you want them, see the size before and after, and download."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'Compress image' }]}
      steps={[
        ['Add your images', 'Choose one picture or up to 50. JPG, PNG, WebP and HEIC work.'],
        ['Pick a level', 'Balanced suits most photos. You can also change the file type or limit the longest side.'],
        ['Download', 'Check the new size of each picture, then save them one by one or all together in a ZIP.'],
      ]}
      advice={{
        heading: 'Which setting should you use?',
        paragraphs: [
          'For photos, keep JPG or choose WebP. Both lower the quality a little, and on a photo you rarely notice. WebP files are often smaller, but some older programs and upload forms do not take them.',
          'For logos and screenshots, keep PNG. PNG has no quality setting, so we store the picture with fewer colours: up to 256, 128 or 64. If it has 256 colours or fewer already, nothing changes in how it looks. Photos saved as PNG can show bands in skies and skin, so save those as JPG.',
          'Pictures from a phone are often 4000 pixels wide or more. If they are only for a website or an email, type 1920 as the longest side. That usually saves more than any quality setting.',
        ],
      }}
      faqs={[
        {
          q: 'Are my photos uploaded?',
          a: 'No. The pictures are compressed in your browser on your own device.',
        },
        {
          q: 'Will I see a difference?',
          a: 'With Best quality or Balanced, most photos look the same at normal size. Smallest can show soft edges and blocks when you zoom in. Your original files are not changed, so you can try another level.',
        },
        {
          q: 'Can I compress an image to an exact size, such as 50 KB?',
          a: 'Yes, with our exact size pages. They look for the best quality that fits under 10 KB, 20 KB, 50 KB, 100 KB and more. You find the links below.',
        },
        {
          q: 'Why was my original kept?',
          a: 'Some pictures are already compressed as far as they sensibly go. If the new file would be bigger, we give you your original back unchanged.',
        },
        {
          q: 'Are the location and camera details removed?',
          a: 'Yes, in every picture we compress, because only the image itself is saved again. If your original is kept, its details stay in the file.',
        },
        {
          q: 'Does a transparent background stay transparent?',
          a: 'Yes in PNG and WebP. JPG has no transparency, so those parts become white.',
        },
        {
          q: 'Can I compress a GIF?',
          a: 'No. This tool is for still pictures. An animated WebP is saved as a still picture too.',
        },
      ]}
      guide={{ href: '/blog/how-to-compress-an-image-to-50kb', label: 'How to compress a photo for online applications' }}
      othersTitle="Exact sizes and other image tools"
      others={[
        ...IMAGE_SIZE_TARGETS.map((t) => ({ href: `/compress-image-to/${t.slug}`, label: `Compress image to ${t.label}` })),
        ...otherImageTools(PATH),
      ]}
      ownLevel={{ href: '/tools/jpg-to-pdf', label: 'Turn images into a PDF' }}
    >
      <CompressImageTool />
    </SizeLanding>
  );
}
