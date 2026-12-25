import type { Faq } from '@/components/landing/ToolJsonLd';

/**
 * The pages under /contract-templates: their text and the wording of each contract.
 * The wording follows the layout rules of `lineStyles` in nda-templates.ts:
 * first line = title, "1. HEADING" = heading, "ROLE:" = party line.
 */
export interface ContractTemplate {
  slug: string;
  /** Short name, used on cards and links. */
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
  text: string;
}

const NOT_ADVICE: Faq = {
  q: 'Is this legal advice?',
  a: 'No. It is a general text to start from, and no lawyer has checked it for your country or your situation. Ask a local lawyer when a lot depends on it.',
};
const FREE: Faq = {
  q: 'Is the template really free?',
  a: 'Yes. You can download it in Word or PDF without an account, change it and use it. We add no logo and no watermark.',
};

const signature = (role: string, name: string, lines: string[] = []) =>
  [`${role}: ${name}`, 'Signature: ___________________________', ...lines, 'Date: ___________________________'].join('\n');

const CONTRACTOR = `INDEPENDENT CONTRACTOR AGREEMENT

This Agreement is made on [Date] (the "Start Date") between:

CLIENT:
[Client name], [Address], represented by [Name], [Job title]

CONTRACTOR:
[Contractor name], [Address]

1. THE WORK
The Contractor will do the following work for the Client (the "Services"): [Describe the work and what will be delivered].
The work will be finished by [Date], or as the parties agree in writing for each part.

2. PAYMENT
The Client will pay the Contractor [Amount and currency] [per hour / per project / per month].
The Contractor will send an invoice [when the work is finished / every month]. The Client will pay each correct invoice within [Number] days after receiving it.
Costs are paid back only if the Client agreed to them in writing first.
The amounts [include / do not include] VAT or sales tax.

3. INDEPENDENT CONTRACTOR
The Contractor works as an independent business and not as an employee, partner or agent of the Client. The Contractor decides how, when and where the work is done, within the agreed results and dates, and may work for others.
The Contractor uses their own equipment, unless agreed otherwise, and pays their own taxes, insurance and social contributions. The Client gives no employee benefits.

4. CHANGES TO THE WORK
If either party wants to change the work, the price or the dates, both must agree in writing before the change applies. An email that both parties confirm is enough.

5. OWNERSHIP OF THE WORK
When the Client has paid in full for a piece of work, the Contractor transfers to the Client all rights in that work that the law allows to be transferred. Until then, the rights stay with the Contractor.
Tools, code, designs and know-how that the Contractor had before or uses for other clients stay the property of the Contractor. Where they are part of the finished work, the Client may use them without a time limit as part of that work.
The Contractor [may / may not] show the finished work in a portfolio.

6. CONFIDENTIALITY
Each party will keep private any non-public information it receives from the other for this work, will use it only for this Agreement and will not share it without written permission.
This does not cover information that is public, that the party already lawfully had, or that the law requires it to disclose. It does not stop anyone from reporting unlawful conduct to a public authority.
This duty continues for [Number] years after the Agreement ends.

7. QUALITY OF THE WORK
The Contractor will do the work with reasonable skill and care and confirms that, as far as the Contractor knows, the work does not break the rights of others.
If something does not match what was agreed, the Client will say so within [Number] days after delivery and the Contractor will correct it without extra payment.

8. LIABILITY
Neither party is responsible to the other for lost profit or other indirect loss. The total responsibility of each party under this Agreement is limited to the amount paid and payable under it.
These limits do not apply where the law does not allow them, for example for intent, fraud or personal injury, and they do not reduce the duty of the Client to pay.

9. ENDING THE AGREEMENT
This Agreement starts on the Start Date and ends when the work is finished and paid.
Either party may end it earlier with [Number] days written notice. If one party seriously breaks the Agreement and does not correct this within 14 days after a written request, the other may end it at once.
The Client will pay for work done up to the end date, and the Contractor will hand over that work.

10. GOVERNING LAW
This Agreement is governed by the laws of [Country or state].

11. GENERAL
This is the whole agreement between the parties about the Services. It can be changed only in writing agreed by both. If one part is not valid, the rest stays in force. Neither party may pass on the Agreement to someone else without written permission. It may be signed electronically and in separate copies.

Both parties have read this Agreement and accept it by signing below.

${signature('CLIENT', '[Client name]', ['Name: [Name]', 'Title: [Job title]'])}

${signature('CONTRACTOR', '[Contractor name]')}`;

const RENTAL = `RESIDENTIAL RENTAL AGREEMENT

This Agreement is made on [Date] between:

LANDLORD:
[Full name or company], [Address], [Phone and email]

TENANT:
[Full name of each tenant], [Current address], [Phone and email]

1. THE HOME
The Landlord rents to the Tenant the home at [Full address], including [Parking space, storage, garden or "nothing else"] (the "Home").
These items belong to the Landlord and stay in the Home: [Furniture and appliances, or "none"].

2. WHO MAY LIVE THERE
Only the Tenant and these people may live in the Home: [Names]. The Tenant will use it as a private home and not for a business that visitors or neighbours would notice.

3. RENTAL PERIOD
The rental starts on [Start date] and [ends on [End date] / continues from month to month until one party ends it].
If the Tenant stays after a fixed end date with the permission of the Landlord, the rental continues from month to month on the same terms, unless the law says otherwise.

4. RENT
The rent is [Amount and currency] per month. It is paid in advance by day [Day] of each month by [Bank transfer or other method] to [Account details].
If the first or last month is not a full month, the rent for it is calculated by the day.
If rent is more than [Number] days late, the Landlord may charge a late fee of [Amount], but never more than the law allows.

5. DEPOSIT
Before moving in, the Tenant pays a deposit of [Amount and currency], which may not be more than the law allows. Where the law requires it, the Landlord will keep the deposit in a protected or separate account.
The Landlord may use the deposit only for unpaid rent, for damage beyond normal wear and for other costs the law allows. The Landlord will return the rest, with a written list of any amounts kept, within [Number] days after the Tenant moves out, or sooner if the law requires it.

6. BILLS
The Tenant pays for: [Electricity, gas, water, internet].
The Landlord pays for: [Property tax, building insurance, building costs].

7. CARE AND REPAIRS
The Landlord will keep the building, the heating, the water and electrical systems and the appliances listed above safe and working, as the law requires.
The Tenant will keep the Home clean, will tell the Landlord quickly about anything that is broken, and will pay for damage caused by the Tenant or by visitors, except normal wear.
The Tenant will not paint, drill large holes or change the Home without written permission.

8. HOUSE RULES
Pets: [Not allowed / Allowed: describe].
Smoking inside: [Not allowed / Allowed].
The Tenant will respect the neighbours and follow the rules of the building. Nothing in this clause limits the right to an assistance animal where the law gives it.

9. VISITS BY THE LANDLORD
The Landlord may enter the Home for repairs, inspections or to show it to new tenants or buyers, at a reasonable time and with at least [24] hours written notice, or longer if the law requires it. In an emergency, such as a fire or a burst pipe, no notice is needed.

10. SUBLETTING
The Tenant may not sublet the Home or pass on this Agreement without written permission from the Landlord.

11. ENDING THE RENTAL
A month to month rental can be ended by either party with [Number] days written notice, or longer if the law requires it. A fixed rental ends on its end date, unless the parties agree on something else in writing or the law gives a right to end it earlier.
If a party seriously breaks this Agreement, the other may end it in the way the law allows. The Landlord may not remove the Tenant or change the locks without the legal process.
When leaving, the Tenant will return all keys and leave the Home clean and in the same condition as at the start, except for normal wear.

12. CONDITION AT THE START
The parties will check the Home together before the Tenant moves in and write down its condition, with photos if possible. Both will sign that list and keep a copy.

13. GOVERNING LAW
This Agreement is governed by the laws of [Country or state]. If the law gives the Tenant or the Landlord a right that this Agreement does not, that right applies. If one part is not valid, the rest stays in force.

14. OTHER AGREEMENTS
[Write anything else you agreed, or "None"].
This Agreement can be changed only in writing signed by both parties. It may be signed electronically where the law allows it.

Both parties have read this Agreement and accept it by signing below.

${signature('LANDLORD', '[Full name]')}

${signature('TENANT', '[Full name]')}`;

const OFFER = `JOB OFFER LETTER

[Date]

COMPANY:
[Company name], [Address]

CANDIDATE:
[Full name], [Address]

Dear [First name],

We are pleased to offer you a job at [Company name] (the "Company"). This letter sets out the main terms.

1. YOUR JOB
Job title: [Job title]
Team: [Department]
You will report to: [Name and job title of manager]
Your main tasks: [Short description]

2. START DATE AND PLACE OF WORK
Your first day will be [Date]. You will work at [Address, remote or hybrid].

3. WORKING HOURS
This is a [full-time / part-time] job of [Number] hours a week, normally [Days and times].

4. PAY
Your pay will be [Amount and currency] per [year / month / hour] before tax. It is paid [every month / every two weeks] by bank transfer, after the deductions the law requires.
Bonus or commission: [Describe, or "None"].

5. BENEFITS AND TIME OFF
You will have [Number] days of paid time off per year, plus [public holidays].
Other benefits: [Health insurance, pension, equipment, or "None"]. The rules of each plan apply.

6. TRIAL PERIOD
The first [Number] months are a trial period. [Describe the notice period during the trial, or delete this section].

7. LENGTH OF THE JOB
This job is [permanent / for a fixed period until [Date]].
[Notice: after the trial period, either side may end the employment with [Number] weeks written notice, or longer if the law requires it.]
[For at-will employment in the United States, use this sentence instead: Your employment is at will. Either you or the Company may end it at any time, with or without a reason or notice, as far as the law allows.]

8. CONDITIONS OF THIS OFFER
This offer depends on: [Proof that you may work in the country, references, a background check where the law allows it, or "No conditions"].

9. OTHER DOCUMENTS
Before or on your first day we will ask you to sign: [Employment contract, confidentiality agreement, or "No other documents"].
If an employment contract is signed later, that contract replaces this letter.

10. YOUR ANSWER
Please sign this letter and send it back by [Date]. If we do not hear from you by then, the offer ends. If you have questions, contact [Name] at [Email or phone].

We look forward to working with you.

${signature('COMPANY', '[Company name]', ['Name: [Name]', 'Title: [Job title]'])}

I have read this letter and I accept the offer.

${signature('CANDIDATE', '[Full name]')}`;

export const CONTRACT_TEMPLATES: ContractTemplate[] = [
  {
    slug: 'independent-contractor-agreement',
    name: 'Contractor agreement',
    h1: 'Free Independent Contractor Agreement Template',
    metaTitle: 'Free Contractor Agreement Template (Word, PDF) | PDFKitFree',
    metaDescription:
      'Free independent contractor agreement template for freelancers and clients. Read the full text, download it in Word or PDF without an account and sign it.',
    summary: 'For freelancers and clients: the work, the price, the dates and who owns the result.',
    intro: 'Use this agreement when a freelancer or other independent business does work for a client. Download it, replace the text in square brackets and have both sides sign.',
    whenToUse: [
      'You hire a freelancer to design, write, build or repair something.',
      'You are the freelancer and your client has no contract of their own.',
      'You worked on trust so far, and a larger project is coming.',
    ],
    clauses: [
      ['The work', 'Describe what will be delivered, how many versions and by when. Most arguments start with a vague line here.'],
      ['Payment', 'Write the amount, the currency, when an invoice is sent and how many days the client has to pay.'],
      ['Independent contractor', 'Says that this is not a job. The way you really work together counts more than the wording, so check the local rules if one client gives you all your work.'],
      ['Ownership of the work', 'The client gets the rights after paying in full. Tools and code the contractor already had stay with the contractor.'],
      ['Ending the agreement', 'Either side can stop with notice, and work that is already done gets paid.'],
    ],
    tips: [
      'Agree on a deposit or part payments for longer projects, and write them in the payment clause.',
      'In some countries, copyright can only be licensed and not transferred. The text says "that the law allows" for this reason.',
      'Tax offices look at how you work and not only at the contract. If the client sets the hours and provides the tools, the person may count as an employee.',
    ],
    faqs: [
      { q: 'What is the difference between a contractor and an employee?', a: 'A contractor runs their own business: they decide how to do the work, may have other clients and pay their own taxes. An employee works under the direction of the employer and gets benefits. The exact test depends on the country.' },
      { q: 'Who owns the work of a freelancer?', a: 'In many countries it is the freelancer, unless a contract says something else. In this template the rights go to the client when the client has paid in full.' },
      { q: 'Do I need a separate NDA?', a: 'Often not, because the template has a short confidentiality clause. If you share private information before the contract is signed, use the one-way NDA first.' },
      { q: 'Can I use it for more than one project?', a: 'Yes. Write in the first clause that each project is described in a separate signed order, with its own price and date.' },
      FREE,
      NOT_ADVICE,
    ],
    text: CONTRACTOR,
  },
  {
    slug: 'rental-agreement',
    name: 'Rental agreement',
    h1: 'Free Rental Agreement Template',
    metaTitle: 'Free Rental Agreement Template (Word and PDF) | PDFKitFree',
    metaDescription:
      'Free rental agreement template for a house, flat or room. Rent, deposit, repairs and notice in plain English. Download in Word or PDF, fill it in and sign.',
    summary: 'For a house, flat or room: rent, deposit, repairs and how the rental ends.',
    intro: 'Use this lease when a private landlord rents a home to a tenant, for a fixed period or month to month. Download it, replace the text in square brackets and have both sides sign.',
    whenToUse: [
      'You rent out a house, a flat or a room for people to live in.',
      'You are a tenant and there is only a spoken agreement so far.',
      'A fixed lease has ended and you want clear terms for the next period.',
    ],
    clauses: [
      ['Rental period', 'Choose a fixed end date or month to month, and delete the part you do not need.'],
      ['Rent', 'The amount, the day it is due and how it is paid. Late fees are limited by law in many places.'],
      ['Deposit', 'How much, what it may be used for and when it comes back. Many places set a maximum and a deadline.'],
      ['Care and repairs', 'The landlord keeps the building and systems working. The tenant keeps the home clean and pays for damage, but not for normal wear.'],
      ['Condition at the start', 'Walk through the home together, write down marks and damage, and take photos. This prevents most arguments about the deposit.'],
    ],
    tips: [
      'Rental law is local and strict. Look up the rules on deposits, notice periods and rent increases for your city, state or country before you sign.',
      'Some places require extra documents. In the United States, for example, most homes built before 1978 need a lead paint disclosure.',
      'In some countries an official or registered contract is required. Check this first, because a private template may not be enough there.',
    ],
    faqs: [
      { q: 'What is the difference between a lease and a rental agreement?', a: 'People often use the two words for the same thing. In the United States, a lease usually has a fixed period and a rental agreement runs from month to month. This template covers both.' },
      { q: 'How much deposit can a landlord ask for?', a: 'It depends on where the home is. Many places limit it to between one and three months of rent, so check your local rule.' },
      { q: 'Can I use it for a room in a shared home?', a: 'Yes. Describe the room and the shared areas in the first clause, and add the house rules you agreed on.' },
      { q: 'Can I use it for a shop or an office?', a: 'No. It is written for homes. A commercial rental needs different terms.' },
      { q: 'Does it have to be signed on paper?', a: 'In many places an electronic signature is fine for a home rental, but some require paper, a witness or registration. Check the rule where the home is.' },
      FREE,
      NOT_ADVICE,
    ],
    text: RENTAL,
  },
  {
    slug: 'job-offer-letter',
    name: 'Job offer letter',
    h1: 'Free Job Offer Letter Template',
    metaTitle: 'Free Job Offer Letter Template (Word and PDF) | PDFKitFree',
    metaDescription:
      'Free job offer letter template with pay, hours, start date and conditions. Read the full text, download it in Word or PDF without an account, and sign it.',
    summary: 'For employers: the job, the pay, the start date and a place for both to sign.',
    intro: 'Use this letter to offer someone a job in writing. It covers the points a candidate wants to see before saying yes. Download it, replace the text in square brackets and send it.',
    whenToUse: [
      'You agreed on a job by phone and want to confirm it in writing.',
      'A candidate asks for a written offer before giving notice at their old job.',
      'You need a clear summary now and will prepare the full contract later.',
    ],
    clauses: [
      ['Pay', 'Write the amount before tax, the period and the payment day. Add bonus rules only if they are decided.'],
      ['Trial period', 'How long it lasts and what notice applies. Delete the section if there is none.'],
      ['Length of the job', 'There are two versions: one with a notice period, used in most countries, and an at-will sentence for the United States. Keep one and delete the other.'],
      ['Conditions', 'Things that must happen first, such as proof that the person may work in the country.'],
      ['Your answer', 'A date by which the candidate should sign, and who to ask.'],
    ],
    tips: [
      'Read the final letter once from the point of view of the candidate. Anything left in square brackets looks careless.',
      'In many countries a signed offer letter can already be binding, so do not promise something that is not decided.',
      'Some countries require a full written contract by the first working day. The letter does not replace it.',
    ],
    faqs: [
      { q: 'Is an offer letter the same as an employment contract?', a: 'Not quite. The letter gives the main terms and asks for an answer. A contract is longer and also covers things like sick leave, confidentiality and ending the job. A signed letter can still be binding.' },
      { q: 'Can I withdraw an offer after sending it?', a: 'Sometimes, for example when a condition in the letter is not met. After the candidate has accepted it can be a breach of contract in some countries, so get advice first.' },
      { q: 'What does at-will employment mean?', a: 'In most of the United States, either side may end the job at any time without giving a reason, as long as the reason is not illegal. Most other countries require notice, so use the other version there.' },
      { q: 'Should the new employee also sign an NDA?', a: 'If they will see private information, yes. You can use our free employee NDA and list it under Other documents.' },
      FREE,
      NOT_ADVICE,
    ],
    text: OFFER,
  },
];

export const CONTRACT_TEMPLATES_INDEX = {
  metaTitle: 'Free Contract Templates in Word and PDF | PDFKitFree',
  metaDescription:
    'Free contract templates in Word and PDF: contractor agreement, rental agreement and job offer letter. Read the full text and download without an account.',
  faqs: [
    { q: 'How do I fill in a template?', a: 'Download the Word file and replace every part in square brackets. You can edit it in Word, Google Docs or LibreOffice.' },
    { q: 'How do we sign it?', a: 'Save the finished file as a PDF and add your signature with Sign PDF. Then send it to the other side to sign the same way.' },
    { q: 'Can I use these templates in any country?', a: 'They are written in general English and leave a place for the country or state whose law applies. Rules for rentals and jobs differ a lot, so check the local law before you sign.' },
    FREE,
    NOT_ADVICE,
  ] as Faq[],
};

export function getContractTemplate(slug: string): ContractTemplate | undefined {
  return CONTRACT_TEMPLATES.find((t) => t.slug === slug);
}
