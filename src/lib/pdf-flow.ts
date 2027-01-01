import type { PDFDocument, PDFFont, PDFPage } from 'pdf-lib';
import { trimFont } from '@/lib/font-trim';
import { loadPdfLib } from '@/lib/load-pdf-lib';

/**
 * Sets text on PDF pages: wrapping, page breaks, mixed styles in one line and links.
 * Used by Text to PDF, Markdown to PDF and the resume maker. The text stays selectable.
 */

export type FontFamily = 'sans' | 'serif' | 'mono';
export type Paper = 'a4' | 'letter';
export type FontLoader = (file: string) => Promise<ArrayBuffer | Uint8Array>;

/** Points. */
export const PAPER_SIZES: Record<Paper, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };

const FONT_FILES: Record<FontFamily, { regular: string; bold: string; italic: string; boldItalic: string }> = {
  sans: { regular: 'NotoSans-Regular', bold: 'NotoSans-Bold', italic: 'NotoSans-Regular_Italic', boldItalic: 'NotoSans-Bold_Italic' },
  serif: { regular: 'NotoSerif-Regular', bold: 'NotoSerif-Bold', italic: 'NotoSerif-Regular_Italic', boldItalic: 'NotoSerif-Bold_Italic' },
  // Noto Sans Mono has no italic.
  mono: { regular: 'NotoSansMono-Regular', bold: 'NotoSansMono-Bold', italic: 'NotoSansMono-Regular', boldItalic: 'NotoSansMono-Bold' },
};

const fetchFont: FontLoader = async (file) => {
  const res = await fetch(`/fonts/${file}`);
  if (!res.ok) throw new Error('The fonts could not be loaded. Check your connection and try again.');
  return res.arrayBuffer();
};

export type Color = [number, number, number];

export function hexColor(hex: string): Color {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export interface Run {
  text: string;
  bold?: boolean;
  italic?: boolean;
  family?: FontFamily;
  size?: number;
  color?: Color;
  link?: string;
  strike?: boolean;
  /** Grey box behind the text, for inline code. */
  shade?: boolean;
}

interface Piece {
  text: string;
  font: PDFFont;
  size: number;
  width: number;
  run: Run;
}

export interface Line {
  pieces: Piece[];
  width: number;
}

export interface TextOptions {
  size?: number;
  /** Line height as a multiple of the size. */
  leading?: number;
  color?: Color;
  /** Space to the left and right, inside the margins. */
  left?: number;
  right?: number;
  align?: 'left' | 'center' | 'right';
  before?: number;
  after?: number;
  /** Points that must still fit below this text, so a heading is not left alone. */
  keep?: number;
  /** Called for each line before it is drawn, for bars and backgrounds. */
  decorate?: (page: PDFPage, top: number, height: number) => void;
}

export interface FlowOptions {
  paper: Paper;
  margin: number;
  family: FontFamily;
  size: number;
  color?: Color;
  title?: string;
  loadFont?: FontLoader;
}

/** Joiners and variation selectors: they only change how a neighbour looks, so losing them needs no warning. */
const INVISIBLE = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u00ad\u200b-\u200f\u2028-\u202e\u2060\ufe00-\ufe0f\ufeff]/g;

/** Common signs the Noto text fonts do not have, written with ones they do. */
const REPLACE: Record<string, string> = { '→': '->', '←': '<-', '⇒': '=>', '‑': '-' };

export class PdfFlow {
  page!: PDFPage;
  /** Top of the next line, measured from the bottom of the page. */
  y = 0;
  readonly width: number;
  readonly height: number;
  /** Characters the fonts do not have. They are left out of the PDF. */
  readonly missing = new Set<string>();
  private shown = 0;
  private lost = 0;
  private fonts = new Map<string, Promise<PDFFont>>();
  private fontBytes = new Map<PDFFont, Uint8Array>();
  private charsets = new Map<PDFFont, Set<number>>();
  private widths = new Map<PDFFont, Map<string, number>>();

  private constructor(
    readonly doc: PDFDocument,
    private readonly lib: typeof import('pdf-lib'),
    readonly options: FlowOptions
  ) {
    [this.width, this.height] = PAPER_SIZES[options.paper];
    this.addPage();
  }

  static async create(options: FlowOptions): Promise<PdfFlow> {
    const lib = await loadPdfLib();
    const { default: fontkit } = await import('@pdf-lib/fontkit');
    const doc = await lib.PDFDocument.create();
    doc.registerFontkit(fontkit);
    if (options.title) doc.setTitle(options.title, { showInWindowTitleBar: true });
    doc.setCreator('PDFKitFree');
    doc.setProducer('PDFKitFree');
    return new PdfFlow(doc, lib, options);
  }

  get contentWidth() {
    return this.width - this.options.margin * 2;
  }

  addPage() {
    this.page = this.doc.addPage([this.width, this.height]);
    this.y = this.height - this.options.margin;
  }

  get atTop() {
    return this.y >= this.height - this.options.margin - 0.01;
  }

  /** Starts a new page when `needed` points do not fit any more. */
  ensure(needed: number) {
    if (!this.atTop && this.y - needed < this.options.margin - 0.01) this.addPage();
  }

  /** Empty space, which is dropped at the top of a page. */
  gap(points: number) {
    if (!this.atTop) this.y -= points;
  }

  private font(run: Run): Promise<PDFFont> {
    const files = FONT_FILES[run.family ?? this.options.family];
    const file = files[run.bold ? (run.italic ? 'boldItalic' : 'bold') : run.italic ? 'italic' : 'regular'];
    let font = this.fonts.get(file);
    if (!font) {
      font = this.embed(file);
      this.fonts.set(file, font);
    }
    return font;
  }

  private async embed(file: string): Promise<PDFFont> {
    // A copy of our own, because finish() clears the unused parts of it.
    const bytes = new Uint8Array(await (this.options.loadFont ?? fetchFont)(`${file}.ttf`)).slice();
    // No ligatures: some programs that read resumes and PDFs lose the letters in "fi".
    const font = await this.doc.embedFont(bytes, { features: { liga: false } });
    this.fontBytes.set(font, bytes);
    return font;
  }

  /** pdf-lib writes the fonts when it saves, so trimming them just before makes the file small. */
  private trimFonts() {
    this.fontBytes.forEach((bytes, font) => {
      const glyphs = new Set<number>();
      // Every word that was measured. Two bytes, so four hex digits, for each glyph.
      this.widths.get(font)?.forEach((_, word) => {
        for (const id of font.encodeText(word).asString().match(/.{4}/g) ?? []) glyphs.add(parseInt(id, 16));
      });
      trimFont(bytes, glyphs);
    });
  }

  private widthOf(font: PDFFont, text: string, size: number): number {
    let known = this.widths.get(font);
    if (!known) this.widths.set(font, (known = new Map()));
    let w = known.get(text);
    if (w === undefined) {
      w = font.widthOfTextAtSize(text, 1000) / 1000;
      known.set(text, w);
    }
    return w * size;
  }

  /** Leaves out what the font cannot show, and remembers it for the warning. */
  private clean(font: PDFFont, text: string): string {
    let charset = this.charsets.get(font);
    if (!charset) this.charsets.set(font, (charset = new Set(font.getCharacterSet())));
    let out = '';
    const plain = text.normalize('NFC').replace(/\t/g, '    ').replace(/[→←⇒‑]/g, (ch) => REPLACE[ch]).replace(INVISIBLE, '');
    for (const ch of Array.from(plain)) {
      if (charset.has(ch.codePointAt(0)!)) {
        out += ch;
        if (ch.trim()) this.shown++;
      } else if (ch.trim()) {
        this.missing.add(ch);
        this.lost++;
      } else {
        out += ' ';
      }
    }
    return out;
  }

  /** Breaks runs into lines that fit `width`. A line break in the text starts a new line. */
  async layout(runs: Run[], width: number, size = this.options.size): Promise<Line[]> {
    const lines: Line[] = [{ pieces: [], width: 0 }];
    let line = lines[0];
    const newLine = () => lines.push((line = { pieces: [], width: 0 }));
    const push = (piece: Piece) => {
      const last = line.pieces[line.pieces.length - 1];
      if (last && last.run === piece.run) {
        last.text += piece.text;
        last.width += piece.width;
      } else line.pieces.push({ ...piece });
      line.width += piece.width;
    };
    /** Spaces at the end of a line would push centred and right-aligned text to the side. */
    const trimEnd = () => {
      for (let last = line.pieces[line.pieces.length - 1]; last; last = line.pieces[line.pieces.length - 1]) {
        const text = last.text.replace(/ +$/, '');
        const w = this.widthOf(last.font, ' ', last.size) * (last.text.length - text.length);
        last.text = text;
        last.width -= w;
        line.width -= w;
        if (text) return;
        line.pieces.pop();
      }
    };

    // Words can continue across runs, as in "un**believ**able", so a word is a list of pieces.
    let word: Piece[] = [];
    const placeWord = () => {
      if (word.length === 0) return;
      const w = word.reduce((sum, p) => sum + p.width, 0);
      if (line.width + w > width + 0.01 && line.pieces.length > 0) {
        trimEnd();
        newLine();
      }
      if (w <= width + 0.01) word.forEach(push);
      else {
        // Longer than a whole line, such as a web address: break it anywhere.
        for (const p of word) {
          for (const ch of Array.from(p.text)) {
            const cw = this.widthOf(p.font, ch, p.size);
            if (line.width + cw > width + 0.01 && line.pieces.length > 0) newLine();
            push({ ...p, text: ch, width: cw });
          }
        }
      }
      word = [];
    };

    for (const run of runs) {
      const font = await this.font(run);
      const runSize = run.size ?? size;
      const parts = run.text.replace(/\r\n?/g, '\n').split('\n');
      parts.forEach((part, i) => {
        if (i > 0) {
          placeWord();
          newLine();
        }
        for (const token of this.clean(font, part).match(/ +|[^ ]+/g) ?? []) {
          const piece: Piece = { text: token, font, size: runSize, run, width: 0 };
          if (token[0] === ' ') {
            placeWord();
            piece.width = this.widthOf(font, ' ', runSize) * token.length;
            push(piece);
          } else {
            piece.width = this.widthOf(font, token, runSize);
            word.push(piece);
          }
        }
      });
    }
    placeWord();
    trimEnd();
    return lines;
  }

  /** Draws one line with its baseline at `y`. */
  drawLine(line: Line, x: number, y: number, color: Color = this.options.color ?? [0.1, 0.1, 0.12], page = this.page) {
    const { rgb } = this.lib;
    for (const p of line.pieces) {
      const c = rgb(...(p.run.color ?? color));
      if (p.run.shade) page.drawRectangle({ x: x - 1.5, y: y - p.size * 0.26, width: p.width + 3, height: p.size * 1.22, color: rgb(0.945, 0.945, 0.96) });
      if (p.text.trim()) page.drawText(p.text, { x, y, size: p.size, font: p.font, color: c });
      if (p.run.strike) page.drawLine({ start: { x, y: y + p.size * 0.28 }, end: { x: x + p.width, y: y + p.size * 0.28 }, thickness: p.size * 0.06, color: c });
      if (p.run.link) {
        page.drawLine({ start: { x, y: y - p.size * 0.12 }, end: { x: x + p.width, y: y - p.size * 0.12 }, thickness: p.size * 0.05, color: c });
        this.link(page, p.run.link, x, y - p.size * 0.25, p.width, p.size * 1.2);
      }
      x += p.width;
    }
  }

  private link(page: PDFPage, target: string, x: number, y: number, w: number, h: number) {
    if (!/^(https?:|mailto:|tel:)/i.test(target)) return;
    let uri: string;
    try {
      uri = encodeURI(decodeURI(target));
    } catch {
      uri = encodeURI(target);
    }
    const { context } = this.doc;
    page.node.addAnnot(
      context.register(
        context.obj({
          Type: 'Annot',
          Subtype: 'Link',
          Rect: [x, y, x + w, y + h],
          Border: [0, 0, 0],
          A: { Type: 'Action', S: 'URI', URI: this.lib.PDFString.of(uri.replace(/([\\()])/g, '\\$1')) },
        })
      )
    );
  }

  /** Writes a paragraph and moves down. Long paragraphs continue on the next page. */
  async text(runs: Run[] | string, o: TextOptions = {}): Promise<void> {
    const list = typeof runs === 'string' ? [{ text: runs }] : runs;
    const size = o.size ?? this.options.size;
    const left = o.left ?? 0;
    const width = this.contentWidth - left - (o.right ?? 0);
    const lines = await this.layout(list, width, size);
    if (o.before) this.gap(o.before);
    lines.forEach((line, i) => {
      const biggest = line.pieces.reduce((max, p) => Math.max(max, p.size), size);
      const step = biggest * (o.leading ?? 1.4);
      this.ensure(step + (i === 0 ? o.keep ?? 0 : 0));
      o.decorate?.(this.page, this.y, step);
      const shift = o.align === 'center' ? (width - line.width) / 2 : o.align === 'right' ? width - line.width : 0;
      // The letters sit in the middle of the line height.
      this.drawLine(line, this.options.margin + left + shift, this.y - step / 2 - biggest * 0.35, o.color);
      this.y -= step;
    });
    if (o.after) this.y -= o.after;
  }

  rule(color: Color, thickness = 0.75, left = 0) {
    const { margin } = this.options;
    this.page.drawLine({ start: { x: margin + left, y: this.y }, end: { x: this.width - margin, y: this.y }, thickness, color: this.lib.rgb(...color) });
  }

  /** A white tick inside a square with its lower left corner at x, y. */
  tick(page: PDFPage, x: number, y: number, size: number) {
    const color = this.lib.rgb(1, 1, 1);
    const at = (px: number, py: number) => ({ x: x + px * size, y: y + py * size });
    page.drawLine({ start: at(0.2, 0.48), end: at(0.42, 0.26), thickness: size * 0.12, color });
    page.drawLine({ start: at(0.42, 0.26), end: at(0.8, 0.72), thickness: size * 0.12, color });
  }

  rect(page: PDFPage, x: number, y: number, width: number, height: number, color: Color) {
    page.drawRectangle({ x, y, width, height, color: this.lib.rgb(...color) });
  }

  /** "Page 1 of 3" at the bottom of every page. */
  async pageNumbers() {
    const pages = this.doc.getPages();
    for (let i = 0; i < pages.length; i++) {
      const [line] = await this.layout([{ text: `Page ${i + 1} of ${pages.length}` }], this.width, 9);
      this.drawLine(line, (this.width - line.width) / 2, Math.max(16, this.options.margin / 2 - 4), [0.4, 0.4, 0.45], pages[i]);
    }
  }

  async finish(): Promise<FlowResult> {
    if (this.lost > 0 && this.lost > this.shown * 0.4) {
      throw new Error(
        `Our PDF fonts cannot show this text (for example "${Array.from(this.missing).slice(0, 5).join(' ')}"). They cover Latin, Greek and Cyrillic letters, but not yet Arabic, Urdu, Hindi, Chinese or Japanese.`
      );
    }
    this.trimFonts();
    return { bytes: await this.doc.save(), pages: this.doc.getPageCount(), missing: Array.from(this.missing) };
  }
}

export interface FlowResult {
  bytes: Uint8Array;
  pages: number;
  /** Characters left out because the fonts do not have them. */
  missing: string[];
}

/** One sentence about characters that were left out, or null. */
export function missingMessage(missing: string[]): string | null {
  if (missing.length === 0) return null;
  const more = missing.length > 12 ? ` and ${missing.length - 12} more` : '';
  return `Left out because our PDF fonts do not have them: ${missing.slice(0, 12).join(' ')}${more}`;
}
