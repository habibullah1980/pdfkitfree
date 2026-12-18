import { marked, type Token, type Tokens } from 'marked';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  LevelFormat,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  type ParagraphChild,
} from 'docx';
import { assertByteLimit, M1A_LIMITS } from './limits';

interface BuildCtx {
  orderedListRefs: string[];
}

function inlineTokensToChildren(
  tokens: Token[] | undefined,
  style: { bold?: boolean; italics?: boolean; strike?: boolean } = {}
): ParagraphChild[] {
  if (!tokens || tokens.length === 0) return [];
  const children: ParagraphChild[] = [];

  for (const tok of tokens) {
    if (tok.type === 'text') {
      const t = tok as Tokens.Text;
      if (t.tokens && t.tokens.length > 0) {
        children.push(...inlineTokensToChildren(t.tokens, style));
      } else {
        children.push(new TextRun({ text: t.text, bold: style.bold, italics: style.italics, strike: style.strike }));
      }
    } else if (tok.type === 'strong') {
      children.push(...inlineTokensToChildren((tok as Tokens.Strong).tokens, { ...style, bold: true }));
    } else if (tok.type === 'em') {
      children.push(...inlineTokensToChildren((tok as Tokens.Em).tokens, { ...style, italics: true }));
    } else if (tok.type === 'del') {
      children.push(...inlineTokensToChildren((tok as Tokens.Del).tokens, { ...style, strike: true }));
    } else if (tok.type === 'codespan') {
      children.push(
        new TextRun({
          text: (tok as Tokens.Codespan).text,
          font: 'Courier New',
          size: 20,
          bold: style.bold,
          italics: style.italics,
        })
      );
    } else if (tok.type === 'link') {
      const link = tok as Tokens.Link;
      const inner = inlineTokensToChildren(link.tokens, style);
      children.push(
        new ExternalHyperlink({
          link: link.href,
          children: inner.length > 0 ? inner : [new TextRun({ text: link.text || link.href, style: 'Hyperlink' })],
        })
      );
    } else if (tok.type === 'br') {
      children.push(new TextRun({ break: 1 }));
    } else if ('text' in tok && typeof tok.text === 'string') {
      children.push(new TextRun({ text: tok.text, bold: style.bold, italics: style.italics }));
    } else if ('raw' in tok && typeof tok.raw === 'string') {
      children.push(new TextRun({ text: tok.raw, bold: style.bold, italics: style.italics }));
    }
  }
  return children;
}

function listTokensToDocxElements(
  listTok: Tokens.List,
  ctx: BuildCtx,
  depth = 0,
  inheritedOrderedRef?: string
): Array<Paragraph | Table> {
  const out: Array<Paragraph | Table> = [];
  const level = Math.min(8, depth);
  let orderedRef = inheritedOrderedRef;
  if (listTok.ordered && !orderedRef) {
    orderedRef = `ordered-list-${ctx.orderedListRefs.length + 1}`;
    ctx.orderedListRefs.push(orderedRef);
  }

  for (const item of listTok.items) {
    const inlineRuns: ParagraphChild[] = [];
    const nestedBlocks: Token[] = [];

    for (const child of item.tokens) {
      if (child.type === 'text') {
        const txt = child as Tokens.Text;
        inlineRuns.push(...(txt.tokens ? inlineTokensToChildren(txt.tokens) : [new TextRun(txt.text)]));
      } else if (child.type === 'paragraph') {
        inlineRuns.push(...inlineTokensToChildren((child as Tokens.Paragraph).tokens));
      } else {
        nestedBlocks.push(child);
      }
    }

    out.push(
      new Paragraph({
        children: inlineRuns.length > 0 ? inlineRuns : [new TextRun(item.text)],
        ...(listTok.ordered && orderedRef
          ? { numbering: { reference: orderedRef, level } }
          : { bullet: { level } }),
      })
    );

    for (const nested of nestedBlocks) {
      if (nested.type === 'list') {
        out.push(...listTokensToDocxElements(nested as Tokens.List, ctx, depth + 1, orderedRef));
      } else {
        // Preserve tables and other block elements nested inside list items
        out.push(...blockTokenToDocxElements(nested, ctx));
      }
    }
  }
  return out;
}

function blockTokenToDocxElements(
  tok: Token,
  ctx: BuildCtx,
  quoteStyle: { italics?: boolean; indentLeft?: number } = {}
): Array<Paragraph | Table> {
  if (tok.type === 'space') return [];

  if (tok.type === 'heading') {
    const h = tok as Tokens.Heading;
    const levels = [
      HeadingLevel.HEADING_1,
      HeadingLevel.HEADING_2,
      HeadingLevel.HEADING_3,
      HeadingLevel.HEADING_4,
      HeadingLevel.HEADING_5,
      HeadingLevel.HEADING_6,
    ];
    return [
      new Paragraph({
        heading: levels[Math.min(5, Math.max(0, h.depth - 1))],
        children: inlineTokensToChildren(h.tokens, { italics: quoteStyle.italics }),
        ...(quoteStyle.indentLeft ? { indent: { left: quoteStyle.indentLeft } } : {}),
      }),
    ];
  }

  if (tok.type === 'paragraph') {
    return [
      new Paragraph({
        children: inlineTokensToChildren((tok as Tokens.Paragraph).tokens, { italics: quoteStyle.italics }),
        ...(quoteStyle.indentLeft ? { indent: { left: quoteStyle.indentLeft } } : {}),
      }),
    ];
  }

  if (tok.type === 'code') {
    const lines = (tok as Tokens.Code).text.split(/\r?\n/);
    const runs: TextRun[] = [];
    lines.forEach((line, idx) => {
      if (idx > 0) runs.push(new TextRun({ break: 1 }));
      runs.push(new TextRun({ text: line, font: 'Courier New', size: 20 }));
    });
    return [
      new Paragraph({
        children: runs,
        shading: { fill: 'F1F5F9' },
        spacing: { before: 120, after: 120 },
        ...(quoteStyle.indentLeft ? { indent: { left: quoteStyle.indentLeft } } : {}),
      }),
    ];
  }

  if (tok.type === 'hr') {
    return [
      new Paragraph({
        thematicBreak: true,
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: 'CBD5E1' } },
      }),
    ];
  }

  if (tok.type === 'list') {
    return listTokensToDocxElements(tok as Tokens.List, ctx, 0);
  }

  if (tok.type === 'blockquote') {
    const bq = tok as Tokens.Blockquote;
    if (bq.tokens && bq.tokens.length > 0) {
      return bq.tokens.flatMap((child) =>
        blockTokenToDocxElements(child, ctx, { italics: true, indentLeft: 720 })
      );
    }
    return [
      new Paragraph({
        children: [new TextRun({ text: bq.text, italics: true })],
        indent: { left: 720 },
      }),
    ];
  }

  if (tok.type === 'table') {
    const tbl = tok as Tokens.Table;
    const headerRow = new TableRow({
      tableHeader: true,
      children: tbl.header.map(
        (cell) =>
          new TableCell({
            shading: { fill: 'EEF2FF' },
            children: [new Paragraph({ children: inlineTokensToChildren(cell.tokens, { bold: true }) })],
          })
      ),
    });
    const bodyRows = tbl.rows.map(
      (row) =>
        new TableRow({
          children: row.map(
            (cell) =>
              new TableCell({
                children: [new Paragraph({ children: inlineTokensToChildren(cell.tokens) })],
              })
          ),
        })
    );
    return [
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: [headerRow, ...bodyRows],
      }),
    ];
  }

  const fallback = 'text' in tok && typeof tok.text === 'string' ? tok.text : 'raw' in tok ? String(tok.raw) : '';
  return fallback.trim() ? [new Paragraph({ children: [new TextRun(fallback)] })] : [];
}

function buildDocxDocument(md: string): Document {
  assertByteLimit(md, M1A_LIMITS.MD_TO_DOCX_BYTES, 'Markdown input');
  const tokens = marked.lexer(md);
  const ctx: BuildCtx = { orderedListRefs: [] };
  const children = tokens.flatMap((tok) => blockTokenToDocxElements(tok, ctx));

  return new Document({
    numbering: {
      config: ctx.orderedListRefs.map((ref) => ({
        reference: ref,
        levels: Array.from({ length: 9 }, (_, level) => ({
          level,
          format: LevelFormat.DECIMAL,
          text: `%${level + 1}.`,
          alignment: AlignmentType.START,
          style: { paragraph: { indent: { left: (level + 1) * 360, hanging: 240 } } },
        })),
      })),
    },
    sections: [
      {
        children: children.length > 0 ? children : [new Paragraph({ text: '' })],
      },
    ],
  });
}

export async function markdownToDocxBlob(md: string): Promise<Blob> {
  return Packer.toBlob(buildDocxDocument(md));
}

export async function markdownToDocxBytes(md: string): Promise<Uint8Array> {
  const buf = await Packer.toBuffer(buildDocxDocument(md));
  return new Uint8Array(buf);
}
