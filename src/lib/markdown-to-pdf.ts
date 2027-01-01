import { marked, type Token, type Tokens } from 'marked';
import { PdfFlow, hexColor, type Color, type FlowResult, type FontFamily, type FontLoader, type Line, type Paper, type Run } from '@/lib/pdf-flow';
import { MAX_TEXT_CHARS } from '@/lib/text-to-pdf';

export interface MarkdownPdfOptions {
  paper: Paper;
  family: FontFamily;
  size: number;
  margin: number;
  pageNumbers: boolean;
  title?: string;
  loadFont?: FontLoader;
}

const LINK = hexColor('#3326C4');
const LINE = hexColor('#CFCFDC');
const CODE_BG = hexColor('#F3F3F8');
const HEADER_BG = hexColor('#EEEDFF');
const QUOTE: Color = [0.35, 0.35, 0.42];
const HEADING_SCALE = [2, 1.55, 1.27, 1.1, 1, 0.95];

const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', reg: '®', trade: '™', hellip: '…', mdash: '—', ndash: '–', euro: '€', pound: '£', times: '×', deg: '°' };

function decodeEntities(text: string): string {
  return text.replace(/&(?:#(\d+)|#x([0-9a-f]+)|([a-z]+));/gi, (all, dec, hex, name) => {
    if (name) return NAMED[name.toLowerCase()] ?? all;
    const code = dec ? parseInt(dec, 10) : parseInt(hex, 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : all;
  });
}

type Style = Omit<Run, 'text'>;

/** Raw HTML is not drawn, only the words in it. `<br>` is a line break. */
const htmlText = (html: string) =>
  decodeEntities(html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, '').replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]*>/g, ''));

function inline(tokens: Token[] | undefined, style: Style = {}): Run[] {
  return (tokens ?? []).flatMap((t): Run[] => {
    switch (t.type) {
      case 'strong':
        return inline(t.tokens, { ...style, bold: true });
      case 'em':
        return inline(t.tokens, { ...style, italic: true });
      case 'del':
        return inline(t.tokens, { ...style, strike: true });
      case 'codespan':
        return [{ ...style, text: (t as Tokens.Codespan).text, family: 'mono', shade: true }];
      case 'checkbox':
        return []; // Drawn next to the list item.
      case 'br':
        return [{ ...style, text: '\n' }];
      case 'link':
        return inline(t.tokens, { ...style, link: (t as Tokens.Link).href, color: LINK });
      case 'image':
        // Pictures on other sites are not fetched, so the description stands in for them.
        return [{ ...style, text: (t as Tokens.Image).text ? `[Image: ${decodeEntities((t as Tokens.Image).text)}]` : '[Image]', italic: true }];
      case 'html':
        return [{ ...style, text: htmlText(t.raw) }];
      case 'escape':
        return [{ ...style, text: (t as Tokens.Escape).text }];
      default: {
        if ('tokens' in t && t.tokens?.length) return inline(t.tokens, style);
        const text = 'text' in t && typeof t.text === 'string' ? t.text : t.raw;
        // A single line break in Markdown is a space.
        return [{ ...style, text: decodeEntities(text).replace(/ *\n */g, ' ') }];
      }
    }
  });
}

interface Context {
  left: number;
  /** x offsets of the quote bars around this block. */
  bars: number[];
  color?: Color;
}

class MarkdownWriter {
  constructor(private readonly flow: PdfFlow) {}

  private get size() {
    return this.flow.options.size;
  }

  private drawBars(ctx: Context) {
    if (ctx.bars.length === 0) return undefined;
    return (page: PdfFlow['page'], top: number, height: number) =>
      ctx.bars.forEach((x) => this.flow.rect(page, this.flow.options.margin + x, top - height, 2.5, height, LINE));
  }

  async blocks(tokens: Token[], ctx: Context): Promise<void> {
    for (const t of tokens) await this.block(t, ctx);
  }

  private async block(t: Token, ctx: Context): Promise<void> {
    const { flow, size } = this;
    const base = { left: ctx.left, color: ctx.color, decorate: this.drawBars(ctx) };
    switch (t.type) {
      case 'space':
      case 'def':
        return;
      case 'heading': {
        const { depth, tokens } = t as Tokens.Heading;
        const h = size * HEADING_SCALE[depth - 1];
        await flow.text(inline(tokens, { bold: true }), { ...base, size: h, leading: 1.25, before: h * 0.7, after: depth <= 2 ? 3 : size * 0.35, keep: size * 3 });
        if (depth <= 2) {
          flow.rule(LINE, 0.75, ctx.left);
          flow.gap(size * 0.7);
        }
        return;
      }
      case 'code':
        return this.code((t as Tokens.Code).text, ctx);
      case 'blockquote':
        await this.blocks((t as Tokens.Blockquote).tokens, { left: ctx.left + 14, bars: [...ctx.bars, ctx.left], color: QUOTE });
        return;
      case 'list':
        return this.list(t as Tokens.List, ctx);
      case 'table':
        return this.table(t as Tokens.Table, ctx);
      case 'hr':
        flow.gap(size * 0.5);
        flow.ensure(size);
        flow.rule(LINE, 1, ctx.left);
        flow.gap(size);
        return;
      case 'html': {
        const text = htmlText(t.raw).trim();
        if (text) await flow.text(text, { ...base, after: size * 0.6 });
        return;
      }
      default:
        await flow.text(inline('tokens' in t && t.tokens ? t.tokens : [t]), { ...base, after: size * 0.6 });
    }
  }

  private async code(text: string, ctx: Context) {
    const { flow, size } = this;
    const bars = this.drawBars(ctx);
    const pad = 8;
    const background = (page: PdfFlow['page'], top: number, height: number) => {
      bars?.(page, top, height);
      flow.rect(page, flow.options.margin + ctx.left, top - height, flow.contentWidth - ctx.left, height, CODE_BG);
    };
    const edge = () => {
      flow.ensure(pad);
      background(flow.page, flow.y, pad);
      flow.y -= pad;
    };
    flow.ensure(pad + size * 2.6);
    edge();
    for (const line of text.split('\n')) {
      await flow.text([{ text: line || ' ', family: 'mono' }], { size: size * 0.88, leading: 1.45, left: ctx.left + pad, right: pad, decorate: background });
    }
    edge();
    flow.gap(size * 0.8);
  }

  private async list(list: Tokens.List, ctx: Context) {
    const { flow, size } = this;
    const last = (Number(list.start) || 1) + list.items.length - 1;
    const indent = list.ordered ? Math.max(20, String(last).length * size * 0.6 + size * 0.9) : 18;
    const inner: Context = { ...ctx, left: ctx.left + indent };
    let n = Number(list.start) || (list.start === 0 ? 0 : 1);
    for (const item of list.items) {
      // The marker is drawn on the same line as the first words, so make room for both first.
      flow.ensure(size * 1.4);
      const y = flow.y - size * 0.7 - size * 0.35;
      const x = flow.options.margin + ctx.left;
      if (item.task) this.checkbox(x + 2, y, Boolean(item.checked));
      else {
        const [marker] = await flow.layout([{ text: list.ordered ? `${n}.` : '•' }], indent);
        flow.drawLine(marker, list.ordered ? x + indent - size * 0.45 - marker.width : x + 6, y, ctx.color);
      }
      n++;
      const tokens = item.tokens.filter((t) => t.type !== 'checkbox');
      if (tokens.length === 0) flow.y -= size * 1.4;
      for (let i = 0; i < tokens.length; i++) {
        const t = tokens[i];
        // Lines of a tight list are close together.
        if (t.type === 'text') await flow.text(inline((t as Tokens.Text).tokens ?? [t]), { left: inner.left, color: ctx.color, decorate: this.drawBars(ctx), after: size * 0.15 });
        else if (i === 0 && (t.type === 'heading' || t.type === 'code' || t.type === 'table' || t.type === 'hr')) {
          flow.y -= size * 1.4;
          await this.block(t, inner);
        } else await this.block(t, inner);
      }
    }
    if (ctx.left === 0 || ctx.bars.length > 0) flow.gap(size * 0.5);
  }

  private checkbox(x: number, y: number, checked: boolean) {
    const s = this.size * 0.78;
    const { page } = this.flow;
    this.flow.rect(page, x, y - 1, s, s, checked ? LINK : hexColor('#8A8AA0'));
    if (checked) this.flow.tick(page, x, y - 1, s);
    else this.flow.rect(page, x + 0.9, y - 0.1, s - 1.8, s - 1.8, [1, 1, 1]);
  }

  private async table(t: Tokens.Table, ctx: Context) {
    const { flow, size } = this;
    const pad = 5;
    const fontSize = size * 0.92;
    const total = flow.contentWidth - ctx.left;
    const rows = [t.header, ...t.rows].map((cells, r) => cells.map((c) => inline(c.tokens, r === 0 ? { bold: true } : {})));
    const columns = t.header.length;

    // Give each column what it needs. When that is too much, wide columns shrink first.
    const natural = new Array<number>(columns).fill(20);
    for (const row of rows) {
      for (let c = 0; c < columns; c++) {
        const lines = await flow.layout(row[c] ?? [], Infinity, fontSize);
        natural[c] = Math.max(natural[c], ...lines.map((l) => l.width + pad * 2 + 1));
      }
    }
    let widths = natural;
    if (natural.reduce((a, b) => a + b, 0) > total) {
      let rest = total;
      let open = natural.map((w, i) => ({ w, i })).sort((a, b) => a.w - b.w);
      widths = new Array<number>(columns).fill(0);
      while (open.length > 0) {
        const share = rest / open.length;
        const { w, i } = open[0];
        widths[i] = Math.min(w, share);
        rest -= widths[i];
        open = open.slice(1);
      }
    }

    const step = fontSize * 1.4;
    const laid: Line[][][] = [];
    for (const row of rows) {
      const cells: Line[][] = [];
      for (let c = 0; c < columns; c++) cells.push(await flow.layout(row[c] ?? [], widths[c] - pad * 2, fontSize));
      laid.push(cells);
    }
    const heightOf = (cells: Line[][]) => Math.max(...cells.map((l) => l.length)) * step + pad * 2;
    const bottom = () => flow.y - flow.options.margin;
    const x0 = flow.options.margin + ctx.left;
    const full = flow.height - flow.options.margin * 2;
    const headerHeight = heightOf(laid[0]);

    const drawRow = (cells: Line[][], from: number, count: number, header: boolean) => {
      const h = count * step + pad * 2;
      const top = flow.y;
      let x = x0;
      for (let c = 0; c < columns; c++) {
        if (header) flow.rect(flow.page, x, top - h, widths[c], h, HEADER_BG);
        cells[c].slice(from, from + count).forEach((line, i) => {
          const spare = widths[c] - pad * 2 - line.width;
          const shift = t.align[c] === 'right' ? spare : t.align[c] === 'center' ? spare / 2 : 0;
          flow.drawLine(line, x + pad + shift, top - pad - step * i - step / 2 - fontSize * 0.35, ctx.color);
        });
        // Borders: the left and top of each cell, then the outer right and bottom.
        flow.rect(flow.page, x, top - h, 0.6, h, LINE);
        x += widths[c];
      }
      flow.rect(flow.page, x, top - h, 0.6, h, LINE);
      flow.rect(flow.page, x0, top - 0.3, x - x0, 0.6, LINE);
      flow.rect(flow.page, x0, top - h - 0.3, x - x0 + 0.6, 0.6, LINE);
      flow.y -= h;
    };
    const linesIn = (cells: Line[][]) => Math.max(...cells.map((l) => l.length));

    flow.gap(size * 0.2);
    // The header stays with the first row where a page can hold both.
    flow.ensure(Math.min(full, headerHeight + (laid[1] ? Math.min(heightOf(laid[1]), step * 3 + pad * 2) : 0)));
    laid.forEach((cells, r) => {
      const lines = linesIn(cells);
      const repeat = r > 0 && headerHeight < full / 3;
      const nextPage = () => {
        flow.addPage();
        if (repeat) drawRow(laid[0], 0, linesIn(laid[0]), true);
      };
      if (heightOf(cells) > bottom() && heightOf(cells) + headerHeight <= full && !flow.atTop) nextPage();
      for (let from = 0; from < lines; ) {
        const fit = Math.floor((bottom() - pad * 2) / step + 0.001);
        if (fit < 1 && !flow.atTop) {
          nextPage();
          continue;
        }
        const count = Math.min(lines - from, Math.max(1, fit));
        drawRow(cells, from, count, r === 0);
        from += count;
        if (from < lines) nextPage();
      }
    });
    flow.gap(size);
  }
}

export async function markdownToPdf(markdown: string, o: MarkdownPdfOptions): Promise<FlowResult> {
  if (!markdown.trim()) throw new Error('Type or paste some Markdown first.');
  if (markdown.length > MAX_TEXT_CHARS) throw new Error('This text is longer than 1 million characters. Split it into parts.');
  // The settings block at the top of many Markdown files is not part of the text.
  const body = markdown.replace(/^\uFEFF?---\r?\n(?=[\w-]+:)[\s\S]*?\r?\n---\r?\n/, '');
  const tokens = marked.lexer(body);
  const heading = tokens.find((t): t is Tokens.Heading => t.type === 'heading');
  const flow = await PdfFlow.create({ ...o, title: o.title ?? (heading ? inline(heading.tokens).map((r) => r.text).join('') : undefined) });
  await new MarkdownWriter(flow).blocks(tokens, { left: 0, bars: [] });
  if (o.pageNumbers) await flow.pageNumbers();
  return flow.finish();
}
