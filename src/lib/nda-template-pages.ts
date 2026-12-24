import type { Faq } from '@/components/landing/ToolJsonLd';
import type { NdaKind } from '@/lib/nda-templates';

/** Text of the pages under /nda-templates. The agreement wording itself is in nda-templates.ts. */
export interface NdaTemplatePage {
  slug: string;
  kind: NdaKind;
  /** Short name, used on cards, links and in file names. */
  name: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  intro: string;
  whenToUse: string[];
  clauses: [string, string][];
  tips: string[];
  faqs: Faq[];
}

const VALID: Faq = {
  q: 'Is a signed NDA from this template legally binding?',
  a: 'An NDA is a contract, and in most countries a clear one signed by both sides can be enforced. How far depends on local law and on your situation. The template is general and not legal advice, so ask a lawyer when a lot depends on it.',
};
const ACCOUNT: Faq = {
  q: 'Do I need an account?',
  a: 'Not to download or copy the template, and not to sign a PDF on our Sign an NDA page. Filling it in online with the NDA generator needs a free account.',
};

export const NDA_TEMPLATE_PAGES: NdaTemplatePage[] = [
  {
    slug: 'mutual-nda',
    kind: 'mutual',
    name: 'Mutual NDA',
    h1: 'Free Mutual NDA Template',
    metaTitle: 'Free Mutual NDA Template (Word and PDF) | PDFKitFree',
    metaDescription:
      'Free mutual NDA template for two companies that both share private information. Read the full text, download it in Word or PDF, fill it in and sign it online.',
    summary: 'Both sides share private information and both agree to protect it.',
    intro:
      'Use this mutual (bilateral) non-disclosure agreement when both sides will share something private. The duties are the same for both. Download it, replace the text in square brackets and sign.',
    whenToUse: [
      'Two companies talk about a partnership or a joint product.',
      'A buyer and a seller look at each other\'s figures before a deal.',
      'A software supplier sees customer data while the customer sees future prices.',
    ],
    clauses: [
      ['One set of duties for both', 'Whoever shares is the Disclosing Party, and whoever receives is the Receiving Party. Each side can be both.'],
      ['Purpose', 'The information may only be used for the reason you write here, so be specific. "Discussing a joint delivery app" is better than "business".'],
      ['Exclusions', 'Public information, things a side already knew and things it develops alone are not covered.'],
      ['Term', 'You choose the number of years. Trade secrets stay protected for as long as they are trade secrets.'],
      ['Return of information', 'Either side can ask for its information to be returned or deleted.'],
    ],
    tips: [
      'Write the registered names of both companies, not the brand names, and check that each person may sign for their company.',
      'If only one side will share anything private, a one-way NDA is shorter and asks less of you.',
    ],
    faqs: [
      { q: 'What is the difference between a mutual and a one-way NDA?', a: 'In a mutual NDA both sides share and both protect. In a one-way NDA only one side shares and the other protects.' },
      { q: 'Is a mutual NDA the same as a bilateral NDA?', a: 'Yes. Both names mean that the two sides have the same duties.' },
      { q: 'How long should a mutual NDA last?', a: 'Many run for two to five years. Choose a period that fits how long the information stays valuable.' },
      { q: 'Can I use it for more than two companies?', a: 'The template is written for two sides. For three or more, add each party and its signature block in the Word file, and have someone check the wording.' },
      ACCOUNT,
      VALID,
    ],
  },
  {
    slug: 'one-way-nda',
    kind: 'unilateral',
    name: 'One-way NDA',
    h1: 'Free One-Way NDA Template',
    metaTitle: 'Free One-Way NDA Template (Word and PDF) | PDFKitFree',
    metaDescription:
      'Free one-way (unilateral) NDA template for freelancers, suppliers and agencies. Read the full text, download it in Word or PDF, fill it in and sign it online.',
    summary: 'One side shares private information and the other agrees to protect it.',
    intro:
      'Use this one-way (unilateral) non-disclosure agreement when you share private information and the other side only receives it. Download it, replace the text in square brackets and sign.',
    whenToUse: [
      'You brief a freelancer or agency on a product that is not public yet.',
      'You send drawings to a supplier so they can quote a price.',
      'You show an idea or business plan to someone who might work with you.',
    ],
    clauses: [
      ['Disclosing and Receiving Party', 'The first party shares and the second promises to protect. Put yourself first if it is your information.'],
      ['Purpose', 'The other side may only use the information for the reason you write here.'],
      ['Who may see it', 'Only employees, officers and advisers who need it and have a duty to keep it private. The Receiving Party answers for them.'],
      ['Disclosure required by law', 'If a court or authority demands the information, the other side may hand over only what is required and should tell you first where the law allows it.'],
      ['No transfer of rights', 'Sharing does not give the other side a licence. The information stays yours.'],
    ],
    tips: [
      'Get it signed before you share anything. The agreement covers information from its start date.',
      'If the receiver is a person and not a company, write their full name as the party and delete the words "represented by" and what follows.',
      'If the other side will share private information with you too, use the mutual NDA.',
    ],
    faqs: [
      { q: 'Is a one-way NDA the same as a unilateral NDA?', a: 'Yes. One side shares and the other promises to keep it private.' },
      { q: 'Do both sides have to sign?', a: 'The side that receives the information must sign, because it makes the promise. It is common for both to sign, so that each has a complete copy.' },
      { q: 'Can I use it for a freelancer or contractor?', a: 'Yes, this is one of the most common uses. It does not cover who owns the finished work, so put that in your contract with the freelancer.' },
      { q: 'Does an NDA protect an idea?', a: 'It protects what you share with the person who signs. It does not stop someone else who has the same idea on their own, and it does not replace a patent or trademark.' },
      ACCOUNT,
      VALID,
    ],
  },
  {
    slug: 'employee-nda',
    kind: 'employee',
    name: 'Employee NDA',
    h1: 'Free Employee NDA Template',
    metaTitle: 'Free Employee NDA Template (Word and PDF) | PDFKitFree',
    metaDescription:
      'Free employee NDA template to protect customer lists, code and plans when you hire. Read the full text, download it in Word or PDF, fill it in and sign it.',
    summary: 'An employee agrees to protect what they learn about the company at work.',
    intro:
      'Use this employee confidentiality agreement when a new or current employee will see customer data, code, prices or plans. Download it, replace the text in square brackets and sign.',
    whenToUse: [
      'A new hire starts and will have access to private systems or files.',
      'Someone moves to a role with customer lists, prices or source code.',
      'An intern or temporary worker joins a project that is not public.',
    ],
    clauses: [
      ['Duties at work and afterwards', 'The employee uses the information only for the job, keeps it private and reports any loss.'],
      ['Skills stay with the person', 'General skills, knowledge and experience are not confidential, so the employee can work elsewhere.'],
      ['Protected rights', 'The employee can still report crimes, harassment or unsafe conditions and talk about pay where the law protects it. The text also has the trade secret notice from 18 U.S.C. § 1833(b) that US employers normally include.'],
      ['Return of information', 'Documents, devices and files go back when the employment ends.'],
      ['Not an employment contract', 'It covers confidentiality only and does not promise a job for any length of time.'],
    ],
    tips: [
      'Give it to the employee before the first day, with time to read it and ask questions.',
      'The template has no non-compete clause. Many places limit or ban those for employees, so get local advice before you add one.',
      'In some countries, asking a current employee to sign later needs something in return, such as a raise or bonus. Check the local rule.',
    ],
    faqs: [
      { q: 'Is an employee NDA the same as a non-compete?', a: 'No. An NDA protects private information. A non-compete limits where a person may work, and many places restrict it. This template does not contain one.' },
      { q: 'Can an NDA stop an employee from reporting something illegal?', a: 'No, and it should not try to. The template says clearly that the employee may report unlawful conduct to a public authority.' },
      { q: 'Does it still apply after the employee leaves?', a: 'Yes, for the number of years you write in the Term clause. Trade secrets stay protected for as long as they are trade secrets.' },
      { q: 'Can I use it for contractors?', a: 'The one-way NDA fits contractors and freelancers better, because this one is written for an employment relationship.' },
      { q: 'Does it work outside the United States?', a: 'You write the country or state whose law applies. The US paragraph only counts where US law applies, and you can delete it in the Word file. Employment rules differ a lot, so have a local lawyer check it.' },
      ACCOUNT,
      VALID,
    ],
  },
];

export const NDA_TEMPLATES_INDEX = {
  metaTitle: 'Free NDA Templates: Mutual, One-Way, Employee | PDFKitFree',
  metaDescription:
    'Free NDA templates in Word and PDF: mutual, one-way and employee. Read the full text, download without an account, fill in the details and sign online.',
  faqs: [
    { q: 'Which NDA template do I need?', a: 'Use the mutual NDA if both sides share private information, the one-way NDA if only one side does, and the employee NDA for people you hire.' },
    { q: 'Are the templates free?', a: 'Yes. You can download, change and use them without paying, and we do not put a logo or watermark on them.' },
    { q: 'Which file types can I get?', a: 'Word (.docx), which you can edit in Word, Google Docs or LibreOffice, and PDF for printing. Both come in A4 and US Letter.' },
    ACCOUNT,
    VALID,
  ] as Faq[],
};

export function getNdaTemplatePage(slug: string): NdaTemplatePage | undefined {
  return NDA_TEMPLATE_PAGES.find((p) => p.slug === slug);
}
