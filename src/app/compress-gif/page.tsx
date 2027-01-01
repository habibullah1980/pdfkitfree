import { Metadata } from 'next';
import { CompressGifTool } from '@/components/tools/CompressGifTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/compress-gif';
const title = 'Compress GIF Online: Free, No Upload | PDFKitFree';
const description =
  'Make an animated GIF smaller for Discord, email or your website. Choose the strength, size and frames. Free, no watermark, and nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['compress gif', 'gif compressor', 'reduce gif size', 'make gif smaller', 'resize gif', 'optimize gif', 'gif compressor for discord'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function CompressGifPage() {
  return (
    <SizeLanding
      heading="Compress GIF"
      intro="Make an animated GIF small enough to send or post. Choose how strong, compare the result and download it."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'Compress GIF' }]}
      steps={[
        ['Choose a GIF', 'Up to 100 MB, animated or still.'],
        ['Pick the strength', 'You can also make the picture smaller or keep fewer frames.'],
        ['Compare and save', 'See how much smaller it got before you download.'],
      ]}
      advice={[
        {
          heading: 'What to change first',
          paragraphs: [
            'Try Medium strength at the same size. It uses fewer colours and stores only the parts of the picture that move, which is hard to see in most clips.',
            'Still too big? Make the picture smaller. Half the width and height leaves a quarter of the dots, and often about a quarter of the file. Keep every 2nd frame last, because that makes movement less smooth.',
          ],
        },
        {
          heading: 'When a GIF will not get smaller',
          paragraphs: [
            'Some GIFs were already compressed well, and small ones with few colours have little left to remove. The tool tells you when a setting does not help, so you never download a larger file by mistake.',
            'If the GIF comes from a film clip, an MP4 is usually far smaller at the same size. Use GIF to MP4 when the place you post it accepts video.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Is my GIF uploaded?',
          a: 'No. Your browser makes the smaller copy on your own device.',
        },
        {
          q: 'Does it still move?',
          a: 'Yes. The animation, the speed and the number of repeats stay the same.',
        },
        {
          q: 'Will it lose quality?',
          a: 'A little. GIF gets smaller by using fewer colours and ignoring tiny changes between frames. Light is hardly visible, Strong can show bands or streaks.',
        },
        {
          q: 'Does it keep a transparent background?',
          a: 'Yes. Transparent GIFs work, but they usually shrink less, because every frame has to be stored whole.',
        },
        {
          q: 'Can I choose an exact size, such as 10 MB?',
          a: 'Not yet. Pick a strength, look at the new size, and change the settings if you need it smaller.',
        },
      ]}
      othersTitle="More free tools"
      others={otherImageTools(PATH)}
    >
      <CompressGifTool />
    </SizeLanding>
  );
}
