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

function listTokensToParagraphs(listTok: Tokens.List, depth = 0): Paragraph[] {
  const out: Paragraph[] = [];
  const level = Math.min(8, depth);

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
        ...(listTok.ordered
          ? { numbering: { reference: 'ordered-list', level } }
          : { bullet: { level } }),
      })
    );

    for (const nested of nestedBlocks) {
      if (nested.type === 'list') {
        out.push(...listTokensToParagraphs(nested as Tokens.List, depth + 1));
      } else {
        out.push(...blockTokenToDocxElements(nested).filter((el): el is Paragraph => el instanceof Paragraph));
      }
    }
  }
  return out;
}

function blockTokenToDocxElements(tok: Token): Array<Paragraph | Table> {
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
        children: inlineTokensToChildren(h.tokens),
      }),
    ];
  }

  if (tok.type === 'paragraph') {
    return [new Paragraph({ children: inlineTokensToChildren((tok as Tokens.Paragraph).tokens) })];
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
    return listTokensToParagraphs(tok as Tokens.List, 0);
  }

  if (tok.type === 'blockquote') {
    const bq = tok as Tokens.Blockquote;
    const inner = bq.tokens.flatMap(blockTokenToDocxElements);
    if (inner.length > 0) {
      return inner.map((el) =>
        el instanceof Paragraph
          ? new Paragraph({
              children: [new TextRun({ text: bq.text, italics: true })],
              indent: { left: 720 },
            })
          : el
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

  // Never silently drop unsupported/raw tokens
  const fallback = 'text' in tok && typeof tok.text === 'string' ? tok.text : 'raw' in tok ? String(tok.raw) : '';
  return fallback.trim() ? [new Paragraph({ children: [new TextRun(fallback)] })] : [];
}

function buildDocxDocument(md: string): Document {
  assertByteLimit(md, M1A_LIMITS.MD_TO_DOCX_BYTES, 'Markdown input');
  const tokens = marked.lexer(md);
  const children = tokens.flatMap(blockTokenToDocxElements);

  return new Document({
    numbering: {
      config: [
        {
          reference: 'ordered-list',
          levels: Array.from({ length: 9 }, (_, level) => ({
            level,
            format: LevelFormat.DECIMAL,
            text: `%${level + 1}.`,
            alignment: AlignmentType.START,
            style: { paragraph: { indent: { left: (level + 1) * 360, hanging: 240 } } },
          })),
        },
      ],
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
