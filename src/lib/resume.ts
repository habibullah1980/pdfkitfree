import { PAPER_SIZES, PdfFlow, hexColor, type Color, type FlowResult, type FontLoader, type Paper } from '@/lib/pdf-flow';

export interface ResumeEntry {
  /** Job title, or degree. */
  title: string;
  /** Employer, or school. */
  place: string;
  location: string;
  start: string;
  end: string;
  /** One point per line. */
  details: string;
}

export interface ResumeSection {
  title: string;
  /** One line per item. */
  body: string;
}

export interface ResumeData {
  name: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  /** Web addresses, one per line. */
  links: string;
  summary: string;
  jobs: ResumeEntry[];
  education: ResumeEntry[];
  /** Separated by commas or line breaks. */
  skills: string;
  languages: string;
  extra: ResumeSection[];
}

export type ResumeStyle = 'modern' | 'classic' | 'compact';

export const RESUME_STYLES: Record<ResumeStyle, { label: string; hint: string }> = {
  modern: { label: 'Modern', hint: 'Clean letters with a colour accent.' },
  classic: { label: 'Classic', hint: 'Centred name and book-style letters.' },
  compact: { label: 'Compact', hint: 'Smaller type, to fit more on a page.' },
};

export const RESUME_COLORS = ['#3326C4', '#0F766E', '#B42318', '#9A3412', '#1F2937'];

export interface ResumeOptions {
  style: ResumeStyle;
  color: string;
  paper: Paper;
  /** A square JPG. */
  photo?: Uint8Array | null;
  loadFont?: FontLoader;
}

export const emptyEntry = (): ResumeEntry => ({ title: '', place: '', location: '', start: '', end: '', details: '' });

export const emptyResume = (): ResumeData => ({
  name: '', headline: '', email: '', phone: '', location: '', links: '', summary: '',
  jobs: [emptyEntry()], education: [emptyEntry()], skills: '', languages: '', extra: [],
});

/** Shown when someone presses "See an example". The person and companies are made up. */
export const EXAMPLE_RESUME: ResumeData = {
  name: 'Alex Morgan',
  headline: 'Marketing Coordinator',
  email: 'alex.morgan@example.com',
  phone: '+1 555 010 0199',
  location: 'Toronto, Canada',
  links: 'https://example.com/alexmorgan',
  summary: 'Marketing coordinator with five years of experience in email, events and social media for small companies. Looking for a role with more responsibility for campaigns.',
  jobs: [
    {
      title: 'Marketing Coordinator', place: 'Northside Foods', location: 'Toronto', start: 'Mar 2022', end: 'Present',
      details: 'Plan and send a monthly newsletter to 12,000 customers\nRaised the open rate from 18% to 27% in one year\nOrganise four trade fairs a year with a budget of $40,000',
    },
    {
      title: 'Marketing Assistant', place: 'Harbour Books', location: 'Hamilton', start: 'Jun 2020', end: 'Feb 2022',
      details: 'Wrote product texts for the online shop\nLooked after three social media accounts',
    },
  ],
  education: [{ title: 'BA in Communication', place: 'Lakeshore College', location: 'Toronto', start: '2016', end: '2020', details: '' }],
  skills: 'Email marketing, Event planning, Copywriting, Google Analytics, Canva, Excel',
  languages: 'English (native), French (good)',
  extra: [{ title: 'Certificates', body: 'Google Analytics Certification, 2023' }],
};

export const splitLines = (text: string) => text.split(/\r?\n/).map((l) => l.replace(/^\s*[-•*]\s+/, '').trim()).filter(Boolean);
const splitList = (text: string) => text.split(/[,;\n]/).map((s) => s.trim()).filter(Boolean);
const entryHasText = (e: ResumeEntry) => Object.values(e).some((v) => v.trim());

export function resumeHasText(d: ResumeData): boolean {
  return Boolean(
    [d.name, d.headline, d.email, d.phone, d.location, d.links, d.summary, d.skills, d.languages].some((v) => v.trim()) ||
      [...d.jobs, ...d.education].some(entryHasText) ||
      d.extra.some((s) => s.body.trim())
  );
}

/** Rebuilds saved data field by field, so an old or damaged copy in the browser cannot break the page. */
export function restoreResume(saved: unknown): ResumeData | null {
  if (!saved || typeof saved !== 'object') return null;
  const from = saved as Record<string, unknown>;
  const pick = <T extends object>(base: T, source: unknown): T => {
    const out = { ...base };
    const values = (source ?? {}) as Record<string, unknown>;
    for (const key of Object.keys(base) as (keyof T & string)[]) {
      if (typeof base[key] === 'string' && typeof values[key] === 'string') out[key] = values[key] as T[typeof key];
    }
    return out;
  };
  const list = <T extends object>(value: unknown, base: () => T): T[] => (Array.isArray(value) ? value.slice(0, 50).map((v) => pick(base(), v)) : []);
  return {
    ...pick(emptyResume(), from),
    jobs: list(from.jobs, emptyEntry),
    education: list(from.education, emptyEntry),
    extra: list(from.extra, () => ({ title: '', body: '' })),
  };
}

const GREY: Color = [0.34, 0.34, 0.4];
const INK: Color = [0.1, 0.1, 0.13];
/** Only the address is shown: "example.com/alex", not "https://www.example.com/alex/". */
const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');

/** The resume as a PDF in one column, which hiring software reads in the right order. */
export async function resumeToPdf(d: ResumeData, o: ResumeOptions): Promise<FlowResult> {
  if (!d.name.trim()) throw new Error('Type your name first.');
  const compact = o.style === 'compact';
  const classic = o.style === 'classic';
  const size = compact ? 9.2 : 10.3;
  const margin = compact ? 42 : 54;
  const flow = await PdfFlow.create({ paper: o.paper, margin, family: classic ? 'serif' : 'sans', size, color: INK, title: `${d.name.trim()} - Resume`, loadFont: o.loadFont });
  const accent = hexColor(o.color);
  const leading = compact ? 1.34 : 1.42;
  const align = classic ? ('center' as const) : ('left' as const);

  let right = 0;
  let photoBottom = Infinity;
  if (o.photo) {
    const image = await flow.doc.embedJpg(o.photo);
    const side = compact ? 62 : 78;
    const [w, h] = PAPER_SIZES[o.paper];
    flow.page.drawImage(image, { x: w - margin - side, y: h - margin - side, width: side, height: side });
    right = side + 16;
    photoBottom = h - margin - side - 6;
  }
  // The centred style keeps the same room on the left, so the name stays in the middle.
  const head = { align, right, left: classic ? right : 0 };

  await flow.text([{ text: d.name.trim(), bold: true }], { ...head, size: compact ? 20 : 25, leading: 1.2, color: classic ? INK : accent });
  if (d.headline.trim()) await flow.text(d.headline.trim(), { ...head, size: size * 1.2, leading: 1.4, color: GREY });

  const contact = [
    ...[d.location, d.phone].map((v) => v.trim()).filter(Boolean).map((text) => ({ text, link: undefined as string | undefined })),
    ...(d.email.trim() ? [{ text: d.email.trim(), link: `mailto:${d.email.trim()}` }] : []),
    ...splitLines(d.links).map((url) => ({ text: shortUrl(url), link: /^https?:/i.test(url) ? url : `https://${url}` })),
  ];
  if (contact.length > 0) {
    await flow.text(
      contact.flatMap((c, i) => [...(i > 0 ? [{ text: '  |  ', color: GREY }] : []), { text: c.text, link: c.link }]),
      { ...head, size: size * 0.96, leading: 1.5, color: GREY, before: 2 }
    );
  }
  if (flow.y > photoBottom) flow.y = photoBottom;

  const heading = async (title: string) => {
    await flow.text([{ text: classic ? title : title.toUpperCase(), bold: true }], {
      align, size: classic ? size * 1.22 : size * 1.02, color: accent, before: size * (compact ? 0.9 : 1.25), leading: 1.35, keep: size * 4,
    });
    flow.rule(classic ? [0.75, 0.75, 0.8] : accent, classic ? 0.6 : 0.9);
    flow.y -= size * 0.45;
  };

  const bullet = async (text: string) => {
    flow.ensure(size * leading);
    const [mark] = await flow.layout([{ text: '•' }], 20);
    flow.drawLine(mark, margin + 3, flow.y - (size * leading) / 2 - size * 0.35, GREY);
    await flow.text(text, { left: 14, leading });
  };

  const entries = async (title: string, list: ResumeEntry[]) => {
    const filled = list.filter(entryHasText);
    if (filled.length === 0) return;
    await heading(title);
    for (let i = 0; i < filled.length; i++) {
      const e = filled[i];
      if (i > 0) flow.gap(size * 0.7);
      const dates = [e.start.trim(), e.end.trim()].filter(Boolean).join(' – ');
      const [dateLine] = await flow.layout([{ text: dates }], 220);
      const main = [e.title.trim(), e.place.trim()].filter(Boolean);
      const points = splitLines(e.details);
      flow.ensure(size * leading * (points.length > 0 ? 3 : 2));
      flow.drawLine(dateLine, flow.width - margin - dateLine.width, flow.y - (size * leading) / 2 - size * 0.35, GREY);
      await flow.text([{ text: main[0] ?? e.location.trim(), bold: true }], { leading, right: dateLine.width + 12 });
      const second = [main[1], main.length > 0 ? e.location.trim() : ''].filter(Boolean).join(', ');
      if (second) await flow.text([{ text: second, italic: classic }], { leading, color: GREY });
      for (const p of points) await bullet(p);
    }
  };

  if (d.summary.trim()) {
    await heading('Profile');
    for (const p of d.summary.trim().split(/\n+/)) await flow.text(p, { leading });
  }
  await entries('Experience', d.jobs);
  await entries('Education', d.education);
  const skills = splitList(d.skills);
  if (skills.length > 0) {
    await heading('Skills');
    await flow.text(skills.join(', '), { leading });
  }
  const languages = splitList(d.languages);
  if (languages.length > 0) {
    await heading('Languages');
    await flow.text(languages.join(', '), { leading });
  }
  for (const s of d.extra) {
    const items = splitLines(s.body);
    if (items.length === 0) continue;
    await heading(s.title.trim() || 'More');
    if (items.length === 1) await flow.text(items[0], { leading });
    else for (const item of items) await bullet(item);
  }
  return flow.finish();
}
