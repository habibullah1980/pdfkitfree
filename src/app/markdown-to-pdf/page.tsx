import { Metadata } from 'next';
import { TextToPdfTool } from '@/components/tools/TextToPdfTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/markdown-to-pdf';
const title = 'Markdown to PDF Converter, Free Online | PDFKitFree';
const description =
  'Convert Markdown to PDF for free. Headings, tables, code, task lists and links are kept, with real text you can search. No sign-up, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['markdown to pdf', 'md to pdf', 'convert markdown to pdf', 'readme to pdf', 'github markdown pdf'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function MarkdownToPdfPage() {
  return (
    <SizeLanding
      heading="Markdown to PDF"
      intro="Paste Markdown or open an .md file and get a well laid out PDF, with headings, tables, code blocks, task lists and working links."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Text & document tools', href: '/text-tools' }, { label: 'Markdown to PDF' }]}
      steps={[
        ['Add your Markdown', 'Paste it or open an .md file. The example shows what is possible.'],
        ['Choose how it looks', 'Pick the letters, text size, paper, margins and page numbers.'],
        ['Make the PDF', 'Check the first pages on the screen, then download the file.'],
      ]}
      advice={{
        heading: 'What is kept in the PDF',
        paragraphs: [
          'Headings, bold, italic, strikethrough, inline code, quotes, numbered and bulleted lists, task lists, tables, code blocks and links are drawn in the PDF. Links stay clickable.',
          'Pictures are not placed in the PDF. You see their description instead. Raw HTML inside the Markdown, footnotes and formulas are not laid out either.',
          'Long lines of code are wrapped, so nothing runs off the page. Choose a smaller text size if a wide table looks cramped.',
        ],
      }}
      faqs={[
        {
          q: 'Is my document uploaded?',
          a: 'No. Everything happens in your browser on your own device.',
        },
        {
          q: 'Which kind of Markdown works?',
          a: 'Standard Markdown and the common GitHub additions: tables, task lists, strikethrough and automatic links.',
        },
        {
          q: 'Can I turn a README into a PDF?',
          a: 'Yes. Open the README.md file or paste its text. Badges and pictures show as text.',
        },
        {
          q: 'Which languages work?',
          a: 'Languages with Latin, Greek or Cyrillic letters. Arabic, Urdu, Hindi, Chinese and Japanese are not possible yet, and emoji are left out. The tool tells you when something cannot be shown.',
        },
        {
          q: 'Can I get a Word file instead?',
          a: 'Yes, with Markdown to Word. It makes a .docx file that you can edit.',
        },
        {
          q: 'Does the PDF have real text?',
          a: 'Yes. You can select, copy and search it, and the file stays small.',
        },
      ]}
      othersTitle="Other text and document tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/markdown-to-word', label: 'Markdown to Word' }}
    >
      <TextToPdfTool kind="markdown" />
    </SizeLanding>
  );
}
