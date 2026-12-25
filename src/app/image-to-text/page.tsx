import { Metadata } from 'next';
import { ImageToTextTool } from '@/components/tools/ImageToTextTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/image-to-text';
const title = 'Image to Text: Free OCR for Photos | PDFKitFree';
const description =
  'Copy the text out of a photo or screenshot for free. OCR in 14 languages, up to 20 pictures at once, runs in your browser. No sign-up, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['image to text', 'photo to text', 'ocr online', 'picture to text', 'screenshot to text', 'extract text from image', 'jpg to text'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function ImageToTextPage() {
  return (
    <SizeLanding
      heading="Image to Text"
      intro="Turn a photo or screenshot into text you can copy, correct and save. It reads 14 languages, takes up to 20 pictures at once and works in your browser."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Image & QR tools', href: '/image-tools' }, { label: 'Image to text' }]}
      steps={[
        ['Add your pictures', 'Choose photos or screenshots, or paste a screenshot with Ctrl+V.'],
        ['Pick the language', 'Choose the language the text is written in. This makes a big difference to the result.'],
        ['Copy or save', 'Correct the text on the page if you need to, then copy it or save it as a .txt file.'],
      ]}
      advice={{
        heading: 'How to get fewer mistakes',
        paragraphs: [
          'Hold the camera straight above the page, use good light and keep your shadow off the paper. If the text is sideways, turn the picture first with our rotate tool.',
          'Screenshots and printed pages work best. Handwriting, curved text on bottles and fancy lettering usually give poor results.',
          'Always check numbers, names and email addresses. A 0 can be read as an O, and a 1 as an l.',
        ],
      }}
      faqs={[
        {
          q: 'Are my pictures uploaded?',
          a: 'No. The text is read on your own device. The first time, your browser downloads the reader and the language file from this site.',
        },
        {
          q: 'Which languages can it read?',
          a: 'English, Spanish, French, German, Portuguese, Italian, Turkish, Indonesian, Russian, Arabic, Urdu, Hindi, Simplified Chinese and Japanese. You choose one language at a time.',
        },
        {
          q: 'Can it read handwriting?',
          a: 'Not reliably. It is made for printed text and text on screens.',
        },
        {
          q: 'Is the layout kept?',
          a: 'Line breaks are kept, but tables, columns and font styles are not. You get plain text.',
        },
        {
          q: 'Can I read a scanned PDF?',
          a: 'Use OCR PDF for that. It reads the pages of a PDF and adds text you can search.',
        },
        {
          q: 'Why was no text found?',
          a: 'The picture may be blurry, turned on its side or in another language than the one you chose. Try a sharper picture, cropped to the text.',
        },
      ]}
      othersTitle="Other image tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/tools/ocr-pdf', label: 'Read a scanned PDF' }}
    >
      <ImageToTextTool />
    </SizeLanding>
  );
}
