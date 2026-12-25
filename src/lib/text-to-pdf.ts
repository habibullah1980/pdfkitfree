import { PdfFlow, type FlowResult, type FontFamily, type FontLoader, type Paper } from '@/lib/pdf-flow';

export interface TextPdfOptions {
  paper: Paper;
  family: FontFamily;
  size: number;
  margin: number;
  pageNumbers: boolean;
  title?: string;
  loadFont?: FontLoader;
}

/** About 400 pages. More than this makes a phone browser run out of memory. */
export const MAX_TEXT_CHARS = 1_000_000;

export async function textToPdf(text: string, o: TextPdfOptions): Promise<FlowResult> {
  if (!text.trim()) throw new Error('Type or paste some text first.');
  if (text.length > MAX_TEXT_CHARS) throw new Error('This text is longer than 1 million characters. Split it into parts.');
  const flow = await PdfFlow.create(o);
  const leading = 1.45;
  for (const line of text.replace(/\r\n?/g, '\n').replace(/\n+$/, '').split('\n')) {
    // A form feed starts a new page in plain text files.
    const parts = line.split('\f');
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) flow.addPage();
      if (parts[i].trim()) await flow.text(parts[i], { leading });
      else if (parts.length === 1) flow.gap(o.size * leading);
    }
  }
  if (o.pageNumbers) await flow.pageNumbers();
  return flow.finish();
}

/** Reads a text file. Old Windows files are often not UTF-8, so those are read as Windows-1252. */
export function decodeText(bytes: Uint8Array): string {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  if (bytes.subarray(0, 4096).includes(0)) throw new Error('This is not a plain text file. For Word files, use Word to PDF.');
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}
