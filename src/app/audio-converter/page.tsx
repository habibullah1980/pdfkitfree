import { Metadata } from 'next';
import { AudioConverterTool } from '@/components/tools/AudioConverterTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/audio-converter';
const title = 'Audio Converter: MP3, WAV, OGG, Free | PDFKitFree';
const description =
  'Free audio converter: turn WAV, M4A, FLAC, AAC or OGG into MP3, WAV or OGG. Up to 20 files at once, no sign-up, and your files are never uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['audio converter', 'mp3 converter', 'wav to mp3', 'm4a to mp3', 'mp3 to wav', 'mp3 to ogg', 'flac to mp3', 'ogg to mp3', 'compress mp3'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function AudioConverterPage() {
  return (
    <SizeLanding
      heading="Audio Converter"
      intro="Turn sound files into MP3, WAV or OGG. Add one file or twenty, listen to the result and download it."
      path={PATH}
      privacyNote="Your audio stays on your device"
      breadcrumbs={[{ label: 'Video & audio tools', href: '/video-tools' }, { label: 'Audio Converter' }]}
      steps={[
        ['Pick a format', 'MP3 plays everywhere, WAV is for editing, OGG is small for games and websites.'],
        ['Add your files', 'MP3, WAV, M4A, AAC, FLAC, OGG and Opus, up to 300 MB each.'],
        ['Listen and download', 'Save each file, or all of them in one ZIP.'],
      ]}
      advice={[
        {
          heading: 'Which format should you choose?',
          paragraphs: [
            'MP3 is the safe choice. Phones, cars, TVs and every music program play it. At 192 kbps, one minute takes about 1.4 MB.',
            'WAV keeps the sound without compression, so audio editors and some phone systems ask for it. It is large: about 10 MB a minute in stereo.',
            'OGG files made here use the Opus codec, which sounds good at low rates. Games, Discord bots and websites like it, but some older players and car radios do not open it.',
          ],
        },
        {
          heading: 'Making an MP3 smaller',
          paragraphs: [
            'Add your MP3, choose MP3 again and pick a lower quality. Going from 320 to 128 kbps makes the file about 60% smaller. For a voice recording, 64 kbps is usually enough.',
            'Converting a small file to a higher number does not make it sound better. It only makes the file larger.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'Are my files uploaded?',
          a: 'No. Your browser converts them on your own device.',
        },
        {
          q: 'Which files can I add?',
          a: 'Anything your browser can play: MP3, WAV, M4A, AAC, FLAC, OGG, Opus and WebM in most browsers. The sound of an MP4 video works too. WMA, AMR and protected music files usually do not.',
        },
        {
          q: 'Does converting lower the quality?',
          a: 'WAV keeps what the original has, in 16-bit quality. MP3 and OGG leave out detail to save space. From 192 kbps in MP3 or 96 kbps in OGG, most people do not hear a difference.',
        },
        {
          q: 'Are the song title and cover kept?',
          a: 'No. Only the sound is converted. Names, covers and other tags are not copied.',
        },
        {
          q: 'Why can I not choose OGG in my browser?',
          a: 'Making OGG needs a part that older versions of Safari do not have. Use MP3 or WAV there, or a current version of Chrome, Edge or Firefox.',
        },
      ]}
      othersTitle="More free tools"
      others={otherImageTools(PATH)}
    >
      <AudioConverterTool />
    </SizeLanding>
  );
}
