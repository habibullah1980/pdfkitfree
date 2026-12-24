import { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { NdaPageContent } from '@/components/landing/NdaPageContent';
import { ToolJsonLd, type Faq } from '@/components/landing/ToolJsonLd';
import NdaGeneratorClient from './page-client';

export const metadata: Metadata = {
  title: { absolute: 'Sign an NDA Online Free, No Account Needed | PDFKitFree' },
  description:
    'Got an NDA to sign? Open the PDF, draw or type your signature, place it on the page and download the signed copy. Free, and the file stays on your device.',
  alternates: {
    canonical: '/nda-generator',
  },
  openGraph: {
    title: 'Sign an NDA Online Free, No Account Needed | PDFKitFree',
    description:
      'Upload your NDA as a PDF, add your signature and download the signed copy.',
    url: `${SITE_CONFIG.url}/nda-generator`,
    type: 'website',
  },
};

const faqs: Faq[] = [
  {
    q: 'Do I need an account to sign an NDA?',
    a: 'No. You can upload a PDF, sign it and download it here without signing up.',
  },
  {
    q: 'Is my NDA uploaded?',
    a: 'No. The PDF is opened and signed in your browser, and it stays on your device.',
  },
  {
    q: 'Is an NDA signed online valid?',
    a: 'In many countries, including the US, the UK and EU members, electronic signatures are generally accepted for ordinary contracts such as NDAs. Rules differ by country, so check with a lawyer if a lot is at stake.',
  },
  {
    q: 'Can two people sign the same NDA?',
    a: 'Yes. Sign it, download it and send the signed PDF to the other person. They can open it here and add their own signature.',
  },
  {
    q: 'Can I sign an NDA on my phone?',
    a: 'Yes. Open this page in your phone browser, choose the PDF, draw your signature with a finger and drag it into place. There is no app to install.',
  },
  {
    q: 'What if I have to sign or initial several pages?',
    a: 'This page places one signature at a time, with an optional date and initials beside it. Use our Sign PDF tool instead when you need several signatures, dates or initials in the same document.',
  },
  {
    q: 'Which files can I sign?',
    a: 'PDF files up to 50 MB. If the PDF has a password, remove it first. If your NDA is a Word document, convert it with Word to PDF.',
  },
];

export default function NdaGeneratorPage() {
  return (
    <>
      <ToolJsonLd
        name="Sign an NDA Online"
        path="/nda-generator"
        description="Upload an NDA as a PDF, add your signature and download the signed copy."
        applicationCategory="BusinessApplication"
        faqs={faqs}
      />
      <NdaGeneratorClient />
      <NdaPageContent
        stepsHeading="How to sign an NDA online"
        steps={[
          ['Upload the NDA', 'Choose the PDF you were sent, up to 50 MB, and read it through on the page.'],
          ['Create your signature', 'Draw it with a mouse or finger, type your name, or upload a picture of your signature.'],
          ['Place and download', 'Put the signature on the right page, add the date or your initials if needed, and save the signed PDF.'],
        ]}
        sections={[
          {
            heading: 'What to check before you sign an NDA',
            items: [
              ['What counts as confidential', 'The definition should be clear. Be careful with wording that covers everything you ever hear or see.'],
              ['How long it lasts', 'Many NDAs run for a few years. Ask why if there is no end date.'],
              ['What you may still do', 'Information that is public, or that you already knew, should be excluded.'],
              ['Extra promises', 'Look for non-compete or non-solicitation clauses. They go further than keeping a secret.'],
              ['Which law applies', 'The governing law decides where a dispute is handled. This matters when the other side is in another country.'],
            ],
          },
          {
            heading: 'After you sign',
            paragraphs: [
              'Download the signed PDF and send it back to the person who asked for it. If they still need to sign, they can open your copy on this page and add their signature next to yours.',
              'Keep your own copy. Nothing is stored here, so a signed file cannot be recovered from this page once you close it.',
            ],
          },
          {
            heading: 'Do you need to write the NDA first?',
            paragraphs: [
              'This page signs a document you already have. If you still need one, download one of our free NDA templates in Word or PDF. The NDA generator can also fill in a mutual, one-way or employee agreement for you, and you can sign it in the same place with a free account.',
              'You can also use this page for other agreements, such as contracts and consent forms. The checklist above is general information, not legal advice.',
            ],
          },
        ]}
        faqs={faqs}
        links={[
          { href: '/nda-templates', label: 'Free NDA templates' },
          { href: '/nda-esign', label: 'Create an NDA from a template' },
          { href: '/tools/sign-pdf', label: 'Sign several pages of a PDF' },
          { href: '/tools/word-to-pdf', label: 'Convert Word to PDF' },
          { href: '/tools/unlock-pdf', label: 'Remove a PDF password' },
          { href: '/blog/how-to-create-and-sign-an-nda-online', label: 'Guide: create and sign an NDA' },
          { href: '/blog/how-to-send-a-pdf-for-signature-free', label: 'Guide: send a PDF for signature' },
          { href: '/blog/how-to-sign-pdf-on-phone', label: 'Guide: sign a PDF on your phone' },
        ]}
      />
    </>
  );
}
