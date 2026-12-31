import type { CompareTableData } from '@/components/landing/CompareTable';
/** Landing pages for "compress PDF to N KB/MB" searches. Each opens the real compressor with a size target. */
export interface SizeTarget {
  slug: string;
  label: string;
  bytes: number;
  useCase: string;
}

const KB = 1024;
const MB = 1024 * 1024;

export const SIZE_TARGETS: SizeTarget[] = [
  { slug: '20kb', label: '20 KB', bytes: 20 * KB, useCase: 'signature scans and tiny attachments on government portals' },
  { slug: '50kb', label: '50 KB', bytes: 50 * KB, useCase: 'online application forms that only accept very small files' },
  { slug: '100kb', label: '100 KB', bytes: 100 * KB, useCase: 'job portals, exam registrations and ID document uploads' },
  { slug: '150kb', label: '150 KB', bytes: 150 * KB, useCase: 'certificates and mark sheets on admission portals' },
  { slug: '200kb', label: '200 KB', bytes: 200 * KB, useCase: 'university applications and visa document uploads' },
  { slug: '300kb', label: '300 KB', bytes: 300 * KB, useCase: 'scanned forms with a few pages' },
  { slug: '500kb', label: '500 KB', bytes: 500 * KB, useCase: 'CVs with photos, invoices and multi-page scans' },
  { slug: '1mb', label: '1 MB', bytes: 1 * MB, useCase: 'email attachments and HR systems with a 1 MB cap' },
  { slug: '2mb', label: '2 MB', bytes: 2 * MB, useCase: 'reports and brochures with many photos' },
];

export function getSizeTarget(slug: string): SizeTarget | undefined {
  return SIZE_TARGETS.find((t) => t.slug === slug);
}

/** "Compress video to N MB" pages. Use cases avoid naming exact limits of apps that change them often. */
export const VIDEO_SIZE_TARGETS: SizeTarget[] = [
  { slug: '5mb', label: '5 MB', bytes: 5 * MB, useCase: 'website forms and support tickets with small upload limits' },
  { slug: '8mb', label: '8 MB', bytes: 8 * MB, useCase: 'chat apps and forms with small upload limits' },
  { slug: '10mb', label: '10 MB', bytes: 10 * MB, useCase: 'company mail servers, forms and chat apps with a 10 MB cap' },
  { slug: '16mb', label: '16 MB', bytes: 16 * MB, useCase: 'messaging apps and phones with limited data' },
  { slug: '20mb', label: '20 MB', bytes: 20 * MB, useCase: 'free Discord accounts and email services with a 20 MB limit' },
  { slug: '25mb', label: '25 MB', bytes: 25 * MB, useCase: 'Gmail and other email attachments' },
  { slug: '50mb', label: '50 MB', bytes: 50 * MB, useCase: 'course portals, job applications and cloud forms' },
  { slug: '100mb', label: '100 MB', bytes: 100 * MB, useCase: 'large uploads, portfolios and shared drives' },
];

/** "Compress image to N KB" pages. */
export const IMAGE_SIZE_TARGETS: SizeTarget[] = [
  { slug: '10kb', label: '10 KB', bytes: 10 * KB, useCase: 'signature images on online application forms' },
  { slug: '20kb', label: '20 KB', bytes: 20 * KB, useCase: 'passport photos and signatures on application portals' },
  { slug: '30kb', label: '30 KB', bytes: 30 * KB, useCase: 'exam and visa application photo uploads' },
  { slug: '50kb', label: '50 KB', bytes: 50 * KB, useCase: 'ID photos and profile pictures on job sites' },
  { slug: '100kb', label: '100 KB', bytes: 100 * KB, useCase: 'online forms, profile photos and email signatures' },
  { slug: '200kb', label: '200 KB', bytes: 200 * KB, useCase: 'product photos and fast-loading web pages' },
  { slug: '500kb', label: '500 KB', bytes: 500 * KB, useCase: 'blog images and marketplace listings' },
  { slug: '1mb', label: '1 MB', bytes: 1 * MB, useCase: 'sharing phone photos by email or chat' },
];

export function findTarget(list: SizeTarget[], slug: string): SizeTarget | undefined {
  return list.find((t) => t.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Advice shown on each size page                                      */
/* ------------------------------------------------------------------ */

export interface SizeAdvice {
  heading: string;
  paragraphs: string[];
  table?: CompareTableData;
}

/**
 * Page counts come from running the compressor's own settings on a scanned-style A4 page of text:
 * about 38 KB per page at the strongest setting, 62 KB, 95 KB, 140 KB, 233 KB and 404 KB at the gentlest.
 */
const PDF_ADVICE: Record<string, string[]> = {
  '20kb': [
    '20 KB is very small for a PDF. In our test, one scanned A4 page of text still came to about 38 KB at the strongest setting, so a full-page scan will often stay above this limit.',
    'What does fit is a PDF made on a computer, such as a one-page letter saved from Word with no pictures, or a tightly cropped scan of a signature.',
    'If your scan will not go under 20 KB, crop it to the part the form needs with Crop PDF, or export the original document to PDF again instead of scanning a printout.',
  ],
  '50kb': [
    '50 KB is enough for one scanned page if the scan is simple. In our test, a scanned A4 page of black text came to about 38 KB at the strongest setting.',
    'At that setting small print looks soft, so open the result and check that names, dates and ID numbers are readable before you submit it.',
    'Two or more scanned pages will usually not fit. Use Remove Pages to keep only the page the form asks for.',
  ],
  '100kb': [
    '100 KB suits a one-page certificate, ID copy or CV. In our test, one scanned A4 page of text came to about 95 KB at a middle setting that is still comfortable to read, and two pages fit at the strongest setting.',
    'Colour photos and patterned backgrounds need more space than plain text. A passport or ID scan compresses better when you crop away the table or scanner lid around it.',
    'If the form has separate boxes for each document, upload them one by one. Every file then gets its own 100 KB.',
  ],
  '150kb': [
    '150 KB gives a single scanned page room to stay sharp. In our test, one scanned A4 page of text came to about 140 KB at a setting that keeps small print clear.',
    'Two scanned pages also fit, at a stronger setting. This is handy for a mark sheet with grades on the back.',
    'Stamps and coloured seals are the first details to fade. Zoom in on them after compressing, and rescan with even lighting if they are hard to make out.',
  ],
  '200kb': [
    '200 KB is a common limit for application documents. In our test, two scanned A4 pages of text fit at a middle setting and three at a stronger one.',
    'For a transcript or bank statement with more pages, download the original PDF from the issuer when you can. Real text takes far less space than a scan of the same page.',
    'If only a few pages matter, use Extract Pages first so that the whole 200 KB goes to them.',
  ],
  '300kb': [
    '300 KB holds a short scanned form. In our test, two A4 pages of scanned text fit with clear small print, three at a middle setting and four at a stronger one.',
    'Blank backs of pages still take space in a scan. Run Remove Blank Pages before compressing.',
    'Scanning in grayscale instead of colour also helps when the form does not need colour.',
  ],
  '500kb': [
    '500 KB is comfortable for most everyday documents. In our test, two scanned A4 pages stayed very clear, and five fit at a middle setting.',
    'A CV with one photo normally gets under 500 KB with little visible change, because the text is stored as text and only the photo is made smaller.',
    'For a longer scan, check the smallest text on the last page as well as the first, since every image gets the same treatment.',
  ],
  '1mb': [
    '1 MB leaves plenty of room. In our test, four scanned A4 pages of text fit at a high setting, and about ten at a middle one.',
    'If a file is far larger than this, the usual cause is phone photos placed in the document at full size. Those shrink a lot before anyone notices.',
    'When you are sending several files in one email, remember that the limit normally applies to all attachments together.',
  ],
  '2mb': [
    '2 MB is enough for a photo-heavy report. In our test, five scanned A4 pages fit at the gentlest setting, eight at the next one and around twenty at a middle one.',
    'Charts and logos drawn as vector graphics are left alone, so they stay sharp however small the file gets.',
    'If a long brochure still will not fit, use Split PDF to send it in two parts, or share a link to the full version.',
  ],
};

/**
 * Dimensions and quality come from running the image tool's own steps on a detailed 2400 x 1600 photo.
 */
const IMAGE_ADVICE: Record<string, string[]> = {
  '10kb': [
    '10 KB works for a signature or a small icon. When we compressed a detailed 2400 x 1600 photo to 10 KB, it ended up at 432 x 288 pixels, which looks rough at full screen.',
    'Crop a signature tightly and photograph it on plain white paper. Empty white areas take almost no space, so the ink keeps its detail.',
  ],
  '20kb': [
    '20 KB is a usual limit for signatures and small ID photos. A detailed 2400 x 1600 test photo came out at 576 x 384 pixels, which is enough for a small photo box on a form.',
    'Crop to head and shoulders before you start. A plain background leaves more of the 20 KB for the face.',
  ],
  '30kb': [
    '30 KB lets a portrait keep more pixels. Our detailed 2400 x 1600 test photo came out at 1008 x 672 pixels, though at a low quality setting.',
    'If your form also sets a width and height, use Resize Image to set them first, then compress the result here. A smaller picture reaches 30 KB with less loss.',
  ],
  '50kb': [
    '50 KB is a good size for a clear profile photo. Our detailed 2400 x 1600 test photo came out at 1320 x 880 pixels, larger than most forms display it.',
    'Because it will be shown small, you can resize it to about 600 pixels wide first and get a noticeably cleaner picture for the same 50 KB.',
  ],
  '100kb': [
    '100 KB keeps most photos looking natural. Our detailed 2400 x 1600 test photo came out at 2040 x 1360 pixels.',
    'For an email signature or a form, that is more pixels than you need. Resizing to 1000 pixels or less before compressing gives smoother skin and skies.',
  ],
  '200kb': [
    '200 KB is a practical size for pictures on a web page. Our detailed 2400 x 1600 test photo kept its full dimensions at medium quality.',
    'For product photos, resize to the width your shop displays, often 1000 to 1600 pixels. Edges and labels then stay crisp.',
  ],
  '500kb': [
    '500 KB leaves little to notice. Our detailed 2400 x 1600 test photo kept its full dimensions at a high quality setting.',
    'It suits blog headers and marketplace listings where visitors may zoom in. For pictures shown small in a page, 200 KB loads faster.',
  ],
  '1mb': [
    '1 MB is close to the original for most phone photos. Our detailed 2400 x 1600 test photo kept its full dimensions at 94% quality.',
    'Keep your original as well. Every time a JPG is compressed again it loses a little more detail, so always start from the first version.',
  ],
};

export function getPdfSizeAdvice(t: SizeTarget): SizeAdvice {
  return { heading: `What fits in a ${t.label} PDF`, paragraphs: PDF_ADVICE[t.slug] ?? [] };
}

export function getImageSizeAdvice(t: SizeTarget): SizeAdvice {
  return { heading: `What a ${t.label} photo looks like`, paragraphs: IMAGE_ADVICE[t.slug] ?? [] };
}

/** Shared with the video compressor, so the advice below always matches what the tool does. */
export const VIDEO_AUDIO_BPS = 128000;
const VIDEO_BUDGET_SHARE = 0.85;
const VIDEO_HEIGHT_STEPS = [
  { height: 1080, minBps: 1500000 },
  { height: 720, minBps: 700000 },
  { height: 480, minBps: 350000 },
];

/** Bits per second left for the picture when a clip has to fit in `targetBytes`. */
export function videoBudgetBps(targetBytes: number, durationSec: number): number {
  return Math.floor((targetBytes * VIDEO_BUDGET_SHARE * 8) / durationSec - VIDEO_AUDIO_BPS);
}

/** Largest picture height that still looks clean at this bitrate. */
export function videoHeightCap(bps: number): number {
  return VIDEO_HEIGHT_STEPS.find((s) => bps >= s.minBps)?.height ?? 360;
}

/** Longest clip, in whole seconds, that keeps the given height at this size. */
export function longestClipSec(targetBytes: number, height: 1080 | 720 | 480): number {
  const step = VIDEO_HEIGHT_STEPS.find((s) => s.height === height)!;
  return Math.floor((targetBytes * VIDEO_BUDGET_SHARE * 8) / (step.minBps + VIDEO_AUDIO_BPS));
}

function clipLength(sec: number): string {
  if (sec < 90) return `${sec} seconds`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m} min ${s} sec` : `${m} min`;
}

export function getVideoSizeAdvice(t: SizeTarget): SizeAdvice {
  const at = (h: 1080 | 720 | 480) => clipLength(longestClipSec(t.bytes, h));
  return {
    heading: `How long a video fits in ${t.label}`,
    paragraphs: [
      `At ${t.label}, the compressor keeps up to 1080p for clips of about ${at(1080)}, 720p up to about ${at(720)}, and 480p up to about ${at(480)}. Longer clips are reduced to 360p. The picture is never enlarged.`,
      `If your clip is longer than ${at(720)}, cut it with the Video Trimmer first. Fewer seconds means more of the ${t.label} goes to each one.`,
      'Calm scenes, such as someone talking to the camera, hold up better at small sizes than sport, water or handheld footage.',
    ],
  };
}
