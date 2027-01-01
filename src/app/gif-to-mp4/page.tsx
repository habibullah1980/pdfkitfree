import { Metadata } from 'next';
import { GifToMp4Tool } from '@/components/tools/GifToMp4Tool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/gif-to-mp4';
const title = 'GIF to MP4 Converter: Free, No Watermark | PDFKitFree';
const description =
  'Convert an animated GIF to an MP4 video for Instagram, WhatsApp or your website. Repeat it to make it longer. Free, no watermark and no upload.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['gif to mp4', 'convert gif to mp4', 'gif to video', 'gif to video converter', 'gif to mp4 for instagram'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function GifToMp4Page() {
  return (
    <SizeLanding
      heading="GIF to MP4 Converter"
      intro="Turn an animated GIF into an MP4 video that is often much smaller and works where GIFs do not."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Video & audio tools', href: '/video-tools' }, { label: 'GIF to MP4 Converter' }]}
      steps={[
        ['Choose a GIF', 'Up to 100 MB and 3 minutes long.'],
        ['Set the repeats', 'Play it once, or repeat a short GIF to make a longer video.'],
        ['Convert and save', 'Watch the MP4 on the page, then download it.'],
      ]}
      advice={[
        {
          heading: 'Why turn a GIF into a video?',
          paragraphs: [
            'Some apps, such as Instagram, do not take a GIF as a normal post but do take MP4. A video of a film clip or screen recording is also often much smaller than the GIF, because MP4 was made for moving pictures.',
            'A simple drawing with a few colours can be the exception. If the MP4 is larger, keep the GIF and try Compress GIF.',
          ],
        },
        {
          heading: 'Short and small GIFs',
          paragraphs: [
            'Many GIFs last only a second or two, and some apps do not accept such short videos. Choose to play the GIF 3 or 5 times and the video gets longer without a visible cut.',
            'Very small GIFs, such as stickers, are made larger so that phones and apps can play the video. The page shows the new size before you download.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Is my GIF uploaded?',
          a: 'No. The video is made in your browser on your own device.',
        },
        {
          q: 'Does the video have sound?',
          a: 'No. A GIF has no sound, so the video is silent.',
        },
        {
          q: 'What happens to a transparent background?',
          a: 'MP4 cannot be see-through. Those parts get the colour you choose, which is white unless you change it.',
        },
        {
          q: 'Which browsers work?',
          a: 'Current versions of Chrome, Edge and Safari. If your browser cannot make MP4 files, the page tells you.',
        },
        {
          q: 'Can I turn the video back into a GIF?',
          a: 'Yes, with Video to GIF. Each conversion loses a little quality, so keep the original.',
        },
      ]}
      othersTitle="More free tools"
      others={otherImageTools(PATH)}
    >
      <GifToMp4Tool />
    </SizeLanding>
  );
}
