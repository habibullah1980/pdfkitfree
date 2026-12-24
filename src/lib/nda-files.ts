import { loadPdfLib } from '@/lib/load-pdf-lib';
import { lineStyles } from '@/lib/nda-templates';

export type PaperSize = 'a4' | 'letter';

/** Points. */
const PAPER: Record<PaperSize, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };
const MARGIN = 56;

/** Draws an agreement as a PDF with selectable text. `header` is a small line at the top of each page. */
export async function agreementToPdf(text: string, paper: PaperSize, header?: string): Promise<Uint8Array> {
  const { PDFDocument, StandardFonts, rgb } = await loadPdfLib();
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.TimesRoman);
  const bold = await doc.embedFont(StandardFonts.TimesRomanBold);
  const [width, height] = PAPER[paper];
  const top = height - MARGIN;

  let page = doc.addPage([width, height]);
  let y = top;
  const decorate = () => {
    if (header) page.drawText(header, { x: MARGIN, y: height - 32, size: 7, font: bold, color: rgb(0.5, 0.5, 0.5) });
  };
  decorate();
  /** Starts a new page when `needed` points do not fit any more. */
  const ensure = (needed: number) => {
    if (y - needed >= MARGIN) return;
    page = doc.addPage([width, height]);
    decorate();
    y = top;
  };

  const lines = lineStyles(text);
  const firstClause = lines.findIndex((l) => l.style === 'heading');
  lines.forEach(({ text: line, style }, i) => {
    if (style === 'blank') {
      y -= 8;
      return;
    }
    const font = style === 'text' ? regular : bold;
    const size = style === 'title' ? 14 : 10.5;
    const step = style === 'title' ? 20 : 14;
    // A heading stays with its text, and a signature block stays in one piece.
    if (style === 'heading') ensure(step * 3);
    if (style === 'party' && i > firstClause) ensure(step * 5);

    let current = '';
    const flush = () => {
      ensure(step);
      y -= step;
      page.drawText(current, { x: MARGIN, y, size, font, color: rgb(0.1, 0.1, 0.1) });
    };
    for (const word of line.split(' ')) {
      const next = current ? `${current} ${word}` : word;
      if (current && font.widthOfTextAtSize(next, size) > width - MARGIN * 2) {
        flush();
        current = word;
      } else {
        current = next;
      }
    }
    flush();
  });

  const pages = doc.getPages();
  pages.forEach((p, i) => {
    const label = `Page ${i + 1} of ${pages.length}`;
    p.drawText(label, { x: (width - regular.widthOfTextAtSize(label, 9)) / 2, y: 28, size: 9, font: regular, color: rgb(0.35, 0.35, 0.35) });
  });
  return doc.save();
}

/** The same agreement as an editable Word file. */
export async function agreementToDocx(text: string, paper: PaperSize): Promise<Blob> {
  const { AlignmentType, Document, Footer, Packer, PageNumber, Paragraph, TextRun } = await import('docx');
  // Word measures pages in twentieths of a point.
  const [width, height] = PAPER[paper].map((n) => Math.round(n * 20));
  const lines = lineStyles(text);
  const firstClause = lines.findIndex((l) => l.style === 'heading');
  const paragraphs = lines.flatMap(({ text: line, style }, i) => {
    if (style === 'blank') return [];
    // The lines of a signature block follow each other until the next gap.
    const inBlock = i > firstClause && lines[i + 1]?.style === 'text' && (style === 'party' || /^(Signature|Name|Title): /.test(line));
    return [
      new Paragraph({
        alignment: style === 'title' ? AlignmentType.CENTER : AlignmentType.LEFT,
        keepNext: style === 'heading' || inBlock,
        spacing: { before: style === 'heading' || style === 'party' ? 200 : 0, after: style === 'title' ? 240 : 100 },
        children: [new TextRun({ text: line, bold: style !== 'text', size: style === 'title' ? 28 : 22 })],
      }),
    ];
  });
  const doc = new Document({
    styles: { default: { document: { run: { font: 'Times New Roman' } } } },
    sections: [
      {
        properties: { page: { size: { width, height }, margin: { top: 1120, bottom: 1120, left: 1120, right: 1120 } } },
        footers: {
          default: new Footer({
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ children: ['Page ', PageNumber.CURRENT, ' of ', PageNumber.TOTAL_PAGES], size: 18 })],
              }),
            ],
          }),
        },
        children: paragraphs,
      },
    ],
  });
  return Packer.toBlob(doc);
}
