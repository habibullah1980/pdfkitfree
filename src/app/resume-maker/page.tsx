import { Metadata } from 'next';
import { ResumeMakerTool } from '@/components/tools/ResumeMakerTool';
import { SizeLanding } from '@/components/landing/SizeLanding';
import { SITE_CONFIG } from '@/lib/site-config';
import { otherImageTools } from '@/lib/image-tool-links';

const PATH = '/resume-maker';
const title = 'Free Resume Maker: PDF, No Sign-Up | PDFKitFree';
const description =
  'Make a resume or CV for free and download it as a PDF. Three designs, a live preview and optional photo. No sign-up, no watermark, nothing is uploaded.';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: ['resume maker', 'free resume builder', 'cv maker', 'resume pdf', 'cv builder no sign up', 'create resume online'],
  alternates: { canonical: PATH },
  openGraph: { title, description, url: `${SITE_CONFIG.url}${PATH}`, type: 'website' },
};

export default function ResumeMakerPage() {
  return (
    <SizeLanding
      heading="Resume Maker"
      intro="Fill in the form, see the finished page next to it and download your resume (CV) as a PDF. It is free to download, with no account and no watermark."
      path={PATH}
      privacyNote="Runs in your browser"
      breadcrumbs={[{ label: 'Text & document tools', href: '/text-tools' }, { label: 'Resume maker' }]}
      steps={[
        ['Fill in your details', 'Add your jobs, education and skills. Parts you leave empty do not show.'],
        ['Choose a design', 'Pick Modern, Classic or Compact, a colour, and A4 or US Letter. A photo is optional.'],
        ['Download the PDF', 'What you see in the preview is the file you get.'],
      ]}
      advice={{
        heading: 'How to write a resume that gets read',
        paragraphs: [
          'Start with the job you want. Put the points that match it first, and leave out what does not help. One page is enough for most people, and two are fine with a long career.',
          'Write what you achieved, with numbers where you can. "Cut delivery time from 5 to 3 days" says more than "responsible for deliveries".',
          'Many companies use software to read resumes. Our PDFs have real text in a simple order, with common headings such as Experience and Education, which helps that software. No design can promise that a program reads everything correctly.',
          'A photo is normal in some countries and unwanted in others, such as the United States, the United Kingdom and Canada. If you are not sure, leave it out.',
        ],
      }}
      faqs={[
        {
          q: 'Is it really free to download?',
          a: 'Yes. There is no payment at the end, no account and no watermark.',
        },
        {
          q: 'Where is my data kept?',
          a: 'What you type is kept in this browser on your own device, so you can come back and continue. It is not sent to us. Your photo is not kept after you close the page. Use Clear the form on a shared computer.',
        },
        {
          q: 'Can I change my resume later?',
          a: 'Yes, in the same browser on the same device. If you clear your browser data, the text is gone.',
        },
        {
          q: 'What is the difference between a resume and a CV?',
          a: 'In many countries they are the same thing. In the United States and Canada, a CV is a longer document for academic jobs, and a resume is one or two pages.',
        },
        {
          q: 'Which languages can I write in?',
          a: 'Any language with Latin, Greek or Cyrillic letters. Arabic, Urdu, Hindi, Chinese and Japanese are not possible yet. The headings, such as Experience, are in English.',
        },
        {
          q: 'Can I get a Word file?',
          a: 'Not from this tool. It makes a PDF, which is what most employers ask for.',
        },
      ]}
      othersTitle="Other text and document tools"
      others={otherImageTools(PATH)}
      ownLevel={{ href: '/tools/merge-pdf', label: 'Join resume and cover letter' }}
    >
      <ResumeMakerTool />
    </SizeLanding>
  );
}
