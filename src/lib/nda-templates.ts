/** The wording of the three NDA templates. Used by the template pages and by the NDA generator. */

export type NdaKind = 'mutual' | 'unilateral' | 'employee';

export interface NdaParty {
  name: string;
  address: string;
  signer: string;
  title: string;
}

export interface NdaDetails {
  /** Disclosing party, first party, or employer. */
  first: NdaParty;
  /** Receiving party, second party, or employee (who signs in person, so `signer` is not used). */
  second: NdaParty;
  date: string;
  purpose: string;
  /** "2 years", or PERPETUAL. */
  duration: string;
  /** Written after "the laws of", for example "the State of Delaware". */
  law: string;
  nonSolicitation: boolean;
  injunctiveRelief: boolean;
}

export const PERPETUAL = 'Indefinite / Perpetual';

/** What the parties are called in the text and on the form. */
export const NDA_ROLES: Record<NdaKind, { first: string; second: string }> = {
  mutual: { first: 'First Party', second: 'Second Party' },
  unilateral: { first: 'Disclosing Party', second: 'Receiving Party' },
  employee: { first: 'Employer', second: 'Employee' },
};

const TITLES: Record<NdaKind, string> = {
  mutual: 'MUTUAL NON-DISCLOSURE AGREEMENT',
  unilateral: 'ONE-WAY NON-DISCLOSURE AGREEMENT',
  employee: 'EMPLOYEE NON-DISCLOSURE AGREEMENT',
};

/** Shown where the person still has to fill something in. */
export const BLANK_DETAILS: NdaDetails = {
  first: { name: '[Company name]', address: '[Address]', signer: '[Name]', title: '[Job title]' },
  second: { name: '[Company or person]', address: '[Address]', signer: '[Name]', title: '[Job title]' },
  date: '[Date]',
  purpose: '[What the information is shared for]',
  duration: '[Number] years',
  law: '[Country or state]',
  nonSolicitation: false,
  injunctiveRelief: true,
};

export function blankDetails(kind: NdaKind): NdaDetails {
  if (kind !== 'employee') return BLANK_DETAILS;
  return {
    ...BLANK_DETAILS,
    second: { name: '[Full name]', address: '[Address]', signer: '[Full name]', title: '[Job title]' },
    purpose: '',
  };
}

/** The form offers "2 Years"; inside a sentence that is "2 years". */
const years = (duration: string) => duration.replace('Year', 'year');

interface Clause {
  title: string;
  body: string[];
}

function commercialClauses(kind: 'mutual' | 'unilateral', d: NdaDetails): Clause[] {
  const mutual = kind === 'mutual';
  const clauses: Clause[] = [
    {
      title: 'PURPOSE',
      body: [`The Confidential Information is shared only for the following purpose: ${d.purpose.trim().replace(/\.$/, '')} (the "Purpose").`],
    },
    {
      title: 'CONFIDENTIAL INFORMATION',
      body: [
        '"Confidential Information" means non-public information that the Disclosing Party shares with the Receiving Party in connection with the Purpose, in any form, that is marked as confidential or that a reasonable person would understand to be confidential. Examples are trade secrets, technical data, software code, financial figures, customer lists and business plans.',
      ],
    },
    {
      title: 'DUTIES OF THE RECEIVING PARTY',
      body: [
        'The Receiving Party agrees:',
        '(a) to use the Confidential Information only for the Purpose;',
        '(b) to protect it with the same care it uses for its own confidential information, and at least with reasonable care;',
        '(c) not to disclose it to anyone else without the written permission of the Disclosing Party;',
        '(d) to share it only with employees, officers and professional advisers who need it for the Purpose and who have a duty to keep it confidential. The Receiving Party is responsible if they break this Agreement.',
      ],
    },
    {
      title: 'EXCLUSIONS',
      body: [
        'Confidential Information does not include information that:',
        '(a) is or becomes public without a breach of this Agreement;',
        '(b) the Receiving Party already lawfully had before it was disclosed;',
        '(c) the Receiving Party lawfully receives from someone who is free to disclose it;',
        '(d) the Receiving Party develops on its own without using the Confidential Information.',
      ],
    },
    {
      title: 'DISCLOSURE REQUIRED BY LAW',
      body: [
        'The Receiving Party may disclose Confidential Information if a law, court or public authority requires it. Where the law allows, it will tell the Disclosing Party first and disclose only what is required. Nothing in this Agreement stops anyone from reporting a crime or unlawful conduct to a public authority.',
      ],
    },
    {
      title: 'TERM',
      body: [
        d.duration === PERPETUAL
          ? 'This Agreement starts on the Effective Date. The duty of confidentiality has no end date and applies for as long as the information remains confidential.'
          : `This Agreement starts on the Effective Date. The duty of confidentiality lasts for ${years(d.duration)} from that date. For trade secrets it lasts for as long as the information remains a trade secret.`,
      ],
    },
    {
      title: 'RETURN OF INFORMATION',
      body: [
        'If the Disclosing Party asks in writing, the Receiving Party will return or delete the Confidential Information. It may keep copies that the law requires it to keep or that are held in routine backups, and this Agreement continues to apply to them.',
      ],
    },
    {
      title: 'NO TRANSFER OF RIGHTS',
      body: ['The Confidential Information stays the property of the Disclosing Party. This Agreement gives no licence to it and does not oblige either party to enter into any other agreement.'],
    },
  ];
  if (d.nonSolicitation) {
    clauses.push({
      title: 'NON-SOLICITATION',
      body: [
        'While this Agreement is in force and for twelve (12) months afterwards, neither party will directly approach an employee or contractor of the other party, whom it met in connection with the Purpose, to offer them work without prior written consent. General job advertisements are allowed.',
      ],
    });
  }
  if (d.injunctiveRelief) {
    clauses.push({
      title: 'INJUNCTIVE RELIEF',
      body: [
        'A breach of this Agreement may cause harm that money alone cannot repair. The Disclosing Party may ask a court to stop or prevent a breach, in addition to any other remedy the law gives it.',
      ],
    });
  }
  clauses.push(...closingClauses(mutual ? 'the parties' : 'the Disclosing Party and the Receiving Party', d.law));
  return clauses;
}

function employeeClauses(d: NdaDetails): Clause[] {
  const clauses: Clause[] = [
    {
      title: 'BACKGROUND',
      body: [`The Employee works or will work for the Employer as ${d.second.title} and will have access to Confidential Information in that role.${d.purpose.trim() ? ` In particular: ${d.purpose.trim()}` : ''}`],
    },
    {
      title: 'CONFIDENTIAL INFORMATION',
      body: [
        '"Confidential Information" means non-public information about the Employer, its customers or its suppliers that the Employee learns through the work, in any form, that is marked as confidential or that a reasonable person would understand to be confidential. Examples are trade secrets, source code, designs, customer lists, prices, financial figures and business plans.',
      ],
    },
    {
      title: 'DUTIES OF THE EMPLOYEE',
      body: [
        'During and after the employment, the Employee agrees:',
        '(a) to use Confidential Information only to do the work for the Employer;',
        '(b) not to disclose it to anyone outside the Employer, or to colleagues who do not need it, without permission;',
        '(c) to follow reasonable security rules of the Employer and not to copy Confidential Information to private accounts or devices without permission;',
        '(d) to tell the Employer promptly about any loss or unauthorised disclosure.',
      ],
    },
    {
      title: 'EXCLUSIONS',
      body: [
        'Confidential Information does not include:',
        '(a) information that is or becomes public without a breach of this Agreement;',
        '(b) information the Employee lawfully had before the employment or lawfully receives from someone who is free to disclose it;',
        '(c) the general skills, knowledge and experience of the Employee.',
      ],
    },
    {
      title: 'PROTECTED RIGHTS',
      body: [
        'Nothing in this Agreement stops the Employee from reporting a crime, discrimination, harassment, unsafe conditions or other unlawful conduct to a public authority, from giving truthful evidence, from talking about pay or working conditions where the law protects this, or from getting legal or medical advice.',
        'Where the law of the United States applies: under 18 U.S.C. § 1833(b), an individual shall not be held criminally or civilly liable under any federal or state trade secret law for the disclosure of a trade secret that is made (a) in confidence to a federal, state or local government official, either directly or indirectly, or to an attorney, solely for the purpose of reporting or investigating a suspected violation of law; or (b) in a complaint or other document filed in a lawsuit or other proceeding, if such filing is made under seal. An individual who files a lawsuit for retaliation by an employer for reporting a suspected violation of law may disclose the trade secret to their attorney and use it in the court proceeding, if any document containing the trade secret is filed under seal and the trade secret is not disclosed except pursuant to court order.',
      ],
    },
    {
      title: 'RETURN OF INFORMATION',
      body: ['When the employment ends, or earlier if the Employer asks, the Employee will return all documents, devices and files that hold Confidential Information and delete any private copies.'],
    },
    {
      title: 'TERM',
      body: [
        d.duration === PERPETUAL
          ? 'This Agreement applies from the Effective Date. The duty of confidentiality has no end date and continues after the employment ends, for as long as the information remains confidential.'
          : `This Agreement applies from the Effective Date, during the employment and for ${years(d.duration)} after it ends. For trade secrets it lasts for as long as the information remains a trade secret.`,
      ],
    },
  ];
  if (d.nonSolicitation) {
    clauses.push({
      title: 'NON-SOLICITATION',
      body: [
        'During the employment and for twelve (12) months afterwards, the Employee will not directly approach employees of the Employer, with whom the Employee worked, to offer them work elsewhere. General job advertisements are allowed. This clause applies only as far as the law allows it.',
      ],
    });
  }
  if (d.injunctiveRelief) {
    clauses.push({
      title: 'INJUNCTIVE RELIEF',
      body: ['A breach of this Agreement may cause harm that money alone cannot repair. The Employer may ask a court to stop or prevent a breach, in addition to any other remedy the law gives it.'],
    });
  }
  clauses.push({
    title: 'NO CHANGE TO THE EMPLOYMENT',
    body: ['This Agreement is not a contract of employment and does not promise employment for any length of time.'],
  });
  clauses.push(...closingClauses('the Employer and the Employee', d.law));
  return clauses;
}

function closingClauses(parties: string, law: string): Clause[] {
  return [
    { title: 'GOVERNING LAW', body: [`This Agreement is governed by the laws of ${law}, without regard to its conflict of laws rules.`] },
    {
      title: 'GENERAL',
      body: [
        `This is the whole agreement between ${parties} about confidentiality and replaces earlier agreements on the same subject. It can be changed only in writing signed by both sides. If one part is not valid, the rest stays in force. It may be signed electronically and in separate copies, which together form one agreement.`,
      ],
    },
  ];
}

function openingLines(kind: NdaKind, d: NdaDetails): string[] {
  const roles = NDA_ROLES[kind];
  const company = (role: string, p: NdaParty) => [`${role.toUpperCase()}:`, `${p.name}, ${p.address}, represented by ${p.signer}, ${p.title}`, ''];
  const lines = [
    `This Non-Disclosure Agreement (the "Agreement") is made on ${d.date} (the "Effective Date") between:`,
    '',
    ...company(roles.first, d.first),
  ];
  if (kind === 'employee') {
    lines.push(
      'EMPLOYEE:',
      `${d.second.name}, ${d.second.address}`,
      '',
      'In this Agreement, the first is the "Employer" and the second is the "Employee".'
    );
  } else {
    lines.push(...company(roles.second, d.second));
    lines.push(
      kind === 'mutual'
        ? 'Each party may share Confidential Information with the other. A party is the "Disclosing Party" for the information it shares and the "Receiving Party" for the information it receives. Both have the same rights and duties.'
        : 'The first is the "Disclosing Party" and shares Confidential Information. The second is the "Receiving Party" and agrees to protect it.'
    );
  }
  return lines;
}

function signatureLines(role: string, party: NdaParty, isPerson: boolean): string[] {
  return [
    `${role.toUpperCase()}: ${party.name}`,
    'Signature: ___________________________',
    ...(isPerson ? [] : [`Name: ${party.signer}`, `Title: ${party.title}`]),
    'Date: ___________________________',
  ];
}

/** The full agreement as plain text, one paragraph per line. */
export function buildNdaText(kind: NdaKind, d: NdaDetails): string {
  const clauses = kind === 'employee' ? employeeClauses(d) : commercialClauses(kind, d);
  const roles = NDA_ROLES[kind];
  return [
    TITLES[kind],
    '',
    ...openingLines(kind, d),
    '',
    ...clauses.flatMap((c, i) => [`${i + 1}. ${c.title}`, ...c.body, '']),
    'Both sides have read this Agreement and accept it by signing below.',
    '',
    ...signatureLines(roles.first, d.first, false),
    '',
    ...signatureLines(roles.second, d.second, kind === 'employee'),
  ].join('\n');
}

/* ------------------------------------------------------------------ */
/* Layout, shared by the page, the PDF and the Word file               */
/* ------------------------------------------------------------------ */

export type LineStyle = 'title' | 'heading' | 'party' | 'text' | 'blank';

export function lineStyles(text: string): { text: string; style: LineStyle }[] {
  let titleSeen = false;
  return text.split('\n').map((raw) => {
    const line = raw.trimEnd();
    if (!line.trim()) return { text: '', style: 'blank' as const };
    if (!titleSeen) {
      titleSeen = true;
      return { text: line, style: 'title' as const };
    }
    if (/^\d+\. [A-Z][A-Z -]+$/.test(line)) return { text: line, style: 'heading' as const };
    if (/^[A-Z][A-Z ]{4,}:/.test(line)) return { text: line, style: 'party' as const };
    return { text: line, style: 'text' as const };
  });
}
