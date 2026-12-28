import { Metadata } from 'next';
import { VideoToMp3Tool } from '@/components/tools/VideoToMp3Tool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/video-to-mp3';
const title = 'Video to MP3 Converter: Free, No Upload | PDFKitFree';
const description =
  'Extract the audio from an MP4, MOV or WebM video and save it as MP3. Free, no sign-up, and the video is converted in your browser, never uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['video to mp3', 'mp4 to mp3', 'extract audio from video', 'convert video to audio', 'mov to mp3'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function VideoToMp3Page() {
  return (
    <SizeLanding
      heading="Video to MP3 Converter"
      intro="Save the sound from a video as an MP3: a talk, a lesson, a voice note or a song from your own recording. Pick a quality, add the video, and download."
      path={PATH}
      privacyNote="Your video stays on your device"
      breadcrumbs={[{ label: 'Video to MP3', href: PATH }]}
      steps={[
        ['Pick a quality', '192 kbps sounds great for most things. Choose 320 kbps for music.'],
        ['Add your video', 'MP4, MOV or WebM up to 500 MB, from your phone or computer.'],
        ['Listen and download', 'Play the MP3 right on the page, then save it.'],
      ]}
      advice={[
        {
          heading: 'How big will the MP3 be?',
          paragraphs: [
            'The size depends on the length and the quality you pick, not on the size of the video. At 128 kbps one minute takes about 1 MB. At 192 kbps it is about 1.4 MB, and at 320 kbps about 2.4 MB. An hour-long lecture at 128 kbps is therefore close to 58 MB.',
            'Pick 128 kbps for speech, such as lessons, meetings and interviews. Pick 192 kbps if there is music too. A higher number cannot bring back sound the video never had, so 320 kbps only makes sense for a good music recording.',
          ],
        },
        {
          heading: 'If there is no sound or an error',
          paragraphs: [
            'Play the video first and check that you can hear it. Screen recordings are often made without sound, and then there is nothing to save.',
            'If your video is over 500 MB, cut out the part you need with the video trimmer and convert that part. If your browser cannot read the sound, try the newest version of Chrome or Edge.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Is my video uploaded?',
          a: 'No. Your browser reads the sound track and makes the MP3 on your own device.',
        },
        {
          q: 'Which videos work?',
          a: 'Most MP4, MOV and WebM files from phones, cameras and screen recorders. If a video uses an unusual audio format your browser cannot read, we tell you instead of making an empty file.',
        },
        {
          q: 'Can I convert a YouTube link?',
          a: 'No. This tool works with video files you already have. Downloading from YouTube is against its terms of service.',
        },
        {
          q: 'Why is there a 500 MB limit?',
          a: 'The whole sound track is held in your device memory while converting. The limit keeps phones and older computers from running out of memory.',
        },
      ]}
      othersTitle="More free tools"
      others={otherImageTools(PATH)}
    >
      <VideoToMp3Tool />
    </SizeLanding>
  );
}
