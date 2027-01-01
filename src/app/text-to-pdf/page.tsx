import { Metadata } from 'next';
import { TextToPdfTool } from '@/components/tools/TextToPdfTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/text-to-pdf';
const title = 'Text to PDF Converter: TXT to PDF Free | PDFKitFree';
const description =
  'Convert text to PDF for free. Paste your text or open a TXT file, choose the font, size and margins, and download. No sign-up, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['text to pdf', 'txt to pdf', 'convert text to pdf', 'notepad to pdf', 'plain text to pdf'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function TextToPdfPage() {
  return (
    <SizeLanding
      heading="Text to PDF"
      intro="Paste your text or open a .txt file and get a clean PDF. You choose the letters, the text size, the paper and the margins."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Text & document tools', href: '/text-tools' }, { label: 'Text to PDF' }]}
      steps={[
        ['Add your text', 'Type it, paste it or open a .txt file.'],
        ['Choose how it looks', 'Pick the letters, text size, A4 or US Letter, margins and page numbers.'],
        ['Make the PDF', 'Check the first pages on the screen, then download the file.'],
      ]}
      advice={{
        heading: 'Which settings should you use?',
        paragraphs: [
          'For letters and essays, choose Book letters in 11 or 12 points with normal margins. For notes, Clean letters are easy to read on a screen.',
          'For logs, code and tables made with spaces, choose Typewriter. Every letter is equally wide, so columns stay in line. A smaller size, such as 9 points, prevents long lines from breaking.',
          'Your line breaks and empty lines are kept. If you want headings, bold text or lists, write in Markdown and use Markdown to PDF.',
        ],
      }}
      faqs={[
        {
          q: 'Is my text uploaded?',
          a: 'No. Everything happens in your browser on your own device.',
        },
        {
          q: 'Can I select and search the text in the PDF?',
          a: 'Yes. It is real text and not a picture, so you can search it and copy it.',
        },
        {
          q: 'Which languages work?',
          a: 'Languages with Latin, Greek or Cyrillic letters, such as English, Spanish, Polish, Turkish, Vietnamese, Greek and Russian. Arabic, Urdu, Hindi, Chinese and Japanese are not possible yet, and emoji are left out. The tool tells you when something cannot be shown.',
        },
        {
          q: 'How long can the text be?',
          a: 'Up to 1 million characters, which is several hundred pages.',
        },
        {
          q: 'Can I convert a Word file?',
          a: 'Use Word to PDF for .docx files. This tool is for plain text.',
        },
        {
          q: 'Is there a watermark?',
          a: 'No. The PDF has only your text and, if you want them, page numbers.',
        },
      ]}
      othersTitle="Other text and document tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/tools/word-to-pdf', label: 'Convert Word to PDF' }}
    >
      <TextToPdfTool kind="text" />
    </SizeLanding>
  );
}
