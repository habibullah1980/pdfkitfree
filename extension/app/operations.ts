import { PDFDocument } from 'pdf-lib';
import { planImageEmbed } from '../../src/lib/image-bytes';
import { canvasToBlob, decodeImage, drawToCanvas } from '../../src/lib/image-decode';
import { safeScale } from '../../src/lib/image-save';
import { buildImageScanPdf, type ScanImageInput, type ScanPageSize } from '../../src/lib/phase2-tools';

/** A message that is safe to show as it is. */
export class ToolError extends Error {}

const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });

/** Joins PDFs in the given order. */
export async function mergePdfs(files: File[], onProgress: (text: string) => void): Promise<Blob> {
  const merged = await PDFDocument.create();
  for (const [index, file] of Array.from(files.entries())) {
    onProgress(`Adding file ${index + 1} of ${files.length}…`);
    let pages;
    try {
      const source = await PDFDocument.load(await file.arrayBuffer());
      pages = await merged.copyPages(source, source.getPageIndices());
    } catch (error) {
      const locked = error instanceof Error && /encrypted/i.test(error.message);
      throw new ToolError(
        locked
          ? `“${file.name}” is password-protected. Unlock it first, then add it again.`
          : `“${file.name}” could not be read. It may be damaged, or not a real PDF.`
      );
    }
    pages.forEach((page) => merged.addPage(page));
  }
  onProgress('Saving…');
  return pdfBlob(await merged.save());
}

/** Puts one picture on each page. JPG and PNG go in without losing quality. */
export async function imagesToPdf(files: File[], pageSize: ScanPageSize, onProgress: (text: string) => void): Promise<Blob> {
  const images: ScanImageInput[] = [];
  for (const [index, file] of Array.from(files.entries())) {
    onProgress(`Adding picture ${index + 1} of ${files.length}…`);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const plan = planImageEmbed(bytes);
    if (plan === 'damaged') throw new ToolError(`“${file.name}” is damaged or only partly downloaded.`);
    let decoded;
    try {
      decoded = await decodeImage(file);
    } catch {
      throw new ToolError(`“${file.name}” could not be opened as a picture.`);
    }
    try {
      const { width, height } = decoded;
      if (plan !== 'redraw') {
        images.push({ bytes, kind: plan, width, height });
        continue;
      }
      const scale = safeScale(width, height);
      const canvas = drawToCanvas(decoded, Math.round(width * scale), Math.round(height * scale), true);
      const jpg = await canvasToBlob(canvas, 'image/jpeg', 0.92);
      images.push({ bytes: new Uint8Array(await jpg.arrayBuffer()), kind: 'jpg', width, height });
    } finally {
      decoded.close();
    }
  }
  onProgress('Saving…');
  return pdfBlob(await buildImageScanPdf(images, { pageSize, orientation: 'auto', marginPt: pageSize === 'auto' ? 0 : 24 }));
}
