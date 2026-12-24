import { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { NdaPageContent } from '@/components/landing/NdaPageContent';
import { ToolJsonLd, type Faq } from '@/components/landing/ToolJsonLd';
import NdaEsignClient from './page-client';

export const metadata: Metadata = {
  title: { absolute: 'eSign an NDA Online Free – NDA Generator | PDFKitFree' },
  description:
    'eSign an NDA online for free. Create a mutual, one-way or employee NDA, or upload your own PDF, then sign and download it. Needs a free account.',
  alternates: {
    canonical: '/nda-esign',
  },
  openGraph: {
    title: 'eSign an NDA Online Free – NDA Generator | PDFKitFree',
    description:
      'Create a mutual or one-way NDA from a free template, or upload your own, and sign it online.',
    url: `${SITE_CONFIG.url}/nda-esign`,
    type: 'website',
  },
};

const faqs: Faq[] = [
  {
    q: 'How do I eSign an NDA?',
    a: 'Fill in the template or upload your NDA as a PDF, then continue to the signing page. Draw, type or upload your signature, drag it onto the signature line, add the date and download the signed PDF.',
  },
  {
    q: 'Is the NDA generator free?',
    a: 'Yes. You need a free account, because the page keeps a history of the documents you sign.',
  },
  {
    q: 'Can I get the template without an account?',
    a: 'Yes. The NDA templates page has the mutual, one-way and employee texts as Word and PDF downloads. There you fill in the details yourself.',
  },
  {
    q: 'Can I change the wording?',
    a: 'Yes. Once the details are filled in, you can edit the full text of the agreement before you download or sign it.',
  },
  {
    q: 'Is an NDA signed online valid?',
    a: 'In many countries, including the US, the UK and EU members, electronic signatures are generally accepted for ordinary contracts such as NDAs. Rules differ by country, so check with a lawyer if a lot is at stake.',
  },
  {
    q: 'Is my NDA stored on your server?',
    a: 'The PDF is created and signed in your browser, and the file itself is not uploaded. When you sign, we save a history entry with the document title, party names, file name, size, page count and date. You can delete it at any time.',
  },
  {
    q: 'Which laws can I choose?',
    a: 'The list has Delaware, California, New York, Texas, England and Wales, and Ontario. For any other place, edit the governing law clause in the text.',
  },
  {
    q: 'How does the other person sign?',
    a: 'Download the PDF and send it to them. They can add their signature with our free Sign an NDA page, which does not need an account.',
  },
];

export default function NdaEsignPage() {
  return (
    <>
      <ToolJsonLd
        name="eSign an NDA Online"
        path="/nda-esign"
        description="Create a mutual, one-way or employee NDA from a template and sign it online."
        applicationCategory="BusinessApplication"
        faqs={faqs}
      />
      <NdaEsignClient />
      <NdaPageContent
        stepsHeading="How to create and eSign an NDA"
        steps={[
          ['Choose the type', 'Pick a mutual NDA if both sides share information, a one-way NDA if only one side does, or an employee NDA for a new hire.'],
          ['Fill in the details', 'Add the two parties, the purpose, the start date, how long it lasts and which law applies.'],
          ['Sign or download', 'Read the text and change anything you need. Then add your signature and date on the page, or save the unsigned PDF.'],
        ]}
        sections={[
          {
            heading: 'How both sides sign the same NDA',
            paragraphs: [
              'Sign your part first and download the PDF. Send it to the other side by email or chat, the way you would send any file.',
              'They open the PDF on our Sign an NDA page, add their own signature and send it back. They do not need an account. We do not email the document for you or send reminders, so agree on a date for the signed copy.',
              'When it comes back, check that the text is the same as the version you signed, and make sure each side keeps a copy with both signatures.',
            ],
          },
          {
            heading: 'Mutual, one-way or employee NDA?',
            items: [
              ['One-way (unilateral) NDA', 'One side shares confidential information and the other agrees to protect it. Use it when you brief a freelancer, a supplier or a new hire.'],
              ['Mutual (bilateral) NDA', 'Both sides share information and both agree to protect it. Use it when two companies discuss a partnership, a joint project or a sale.'],
              ['Employee NDA', 'An employee agrees to protect what they learn at work. It leaves their right to report unlawful conduct untouched.'],
            ],
          },
          {
            heading: 'What the NDA template covers',
            items: [
              ['Parties and purpose', 'Who is sharing, who is receiving, and why the information is being shared.'],
              ['Confidential information', 'What is protected, such as trade secrets, code, financial figures, customer lists and business plans.'],
              ['Obligations', 'How the receiving side must protect the information, and who inside the company may see it.'],
              ['Exclusions', 'What is not covered, such as information that is already public or that the other side already had.'],
              ['Term and governing law', 'How long the duty lasts, from one year to no end date, and which law applies.'],
              ['Optional clauses', 'You can include or leave out non-solicitation and injunctive relief.'],
            ],
          },
          {
            heading: 'Before you send it',
            paragraphs: [
              'Replace every sample name and address in the form with your own. Check that each company name matches its official registration and that the person signing is allowed to sign for it.',
              'The template is a starting point, not legal advice. For a high-value deal, or if the other side is in another country, ask a lawyer to review it.',
            ],
          },
        ]}
        faqs={faqs}
        links={[
          { href: '/nda-templates', label: 'NDA templates in Word and PDF' },
          { href: '/nda-generator', label: 'Sign an NDA without an account' },
          { href: '/tools/sign-pdf', label: 'Sign any PDF' },
          { href: '/tools/protect-pdf', label: 'Password-protect a PDF' },
          { href: '/blog/one-way-vs-mutual-nda', label: 'Guide: one-way or mutual NDA?' },
          { href: '/blog/how-to-create-and-sign-an-nda-online', label: 'Guide: create and sign an NDA' },
          { href: '/blog/how-to-send-a-pdf-for-signature-free', label: 'Guide: send a PDF for signature' },
          { href: '/blog/electronic-signature-legality-guide', label: 'Guide: are electronic signatures legal?' },
        ]}
      />
    </>
  );
}
