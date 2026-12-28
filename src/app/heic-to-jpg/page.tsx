import { Metadata } from 'next';
import { HeicToJpgTool } from '@/components/tools/HeicToJpgTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/heic-to-jpg';
const title = 'HEIC to JPG Converter: Free, Batch, No Upload | PDFKitFree';
const description =
  'Convert iPhone HEIC photos to JPG for free. Convert up to 50 at once and download a zip. Photos are converted in your browser and never uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['heic to jpg', 'convert heic to jpg', 'iphone photo to jpg', 'heic converter', 'heif to jpg'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function HeicToJPGPage() {
  return (
    <SizeLanding
      heading="HEIC to JPG Converter"
      intro="iPhones save photos as HEIC, which many websites, Windows apps and forms do not accept. Convert them to JPG here, one photo or a whole batch, without uploading anything."
      path={PATH}
      privacyNote="Photos stay on your device"
      breadcrumbs={[{ label: 'HEIC to JPG', href: PATH }]}
      steps={[
        ['Add HEIC photos', 'Pick up to 50 photos from your phone or computer, or drag them in.'],
        ['We convert them', 'Each photo is decoded and saved as JPG right in your browser.'],
        ['Download', 'Save each photo, or download them all together as one zip file.'],
      ]}
      advice={[
        {
          heading: 'JPG or PNG for iPhone photos?',
          paragraphs: [
            'Choose JPG for almost everything: email, forms, printing and social media. A JPG at 90% quality looks the same as the original and opens on any device. Expect it to be somewhat larger than the HEIC, because HEIC squeezes photos harder.',
            'Choose PNG if you plan to edit the picture several times, since saving a PNG again never loses detail. The price is size: a PNG of a normal photo is often several times larger than the JPG.',
          ],
        },
        {
          heading: 'If a photo does not convert',
          paragraphs: [
            'The tool only takes files that end in .heic or .heif and skips the rest. If your photos arrived by email or from a website, they may already be JPGs, because iPhones often convert them while sending. Look at the end of the file name.',
            'A Live Photo is a picture plus a short video. You get the picture. On an older phone, convert big batches in groups of 10 or so, because each photo is opened at full size in memory.',
          ],
        },
      ]}
      faqs={[
        {
          q: 'What is a HEIC file?',
          a: 'HEIC (or HEIF) is the photo format iPhones and iPads use by default. It saves space, but many websites and Windows programs cannot open it, so converting to JPG makes the photo work everywhere.',
        },
        {
          q: 'Are my photos uploaded?',
          a: 'No. Conversion happens in your browser. The first HEIC photo may take a few seconds while the converter loads, then the rest are quicker.',
        },
        {
          q: 'Will I lose quality?',
          a: 'JPG uses compression, so we default to 90% quality, which looks the same as the original to the eye. You can raise it to 100% if you prefer.',
        },
        {
          q: 'Is the location and camera data kept?',
          a: 'No. The converted file contains only the picture, without GPS location or camera details. That is safer for sharing online.',
        },
        {
          q: 'Can I convert to PNG instead?',
          a: 'Yes. Use the switch above the drop area to choose PNG.',
        },
      ]}
      guide={{ href: '/blog/how-to-convert-heic-to-jpg', label: 'How to open HEIC photos, and make your iPhone take JPG' }}
      othersTitle="More free tools"
      others={otherImageTools(PATH)}
    >
      <HeicToJpgTool defaultFormat="jpg" />
    </SizeLanding>
  );
}
