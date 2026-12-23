/**
 * pdf-lib is about 175 kB compressed. Loading it when a file is chosen, not
 * with the page, keeps tool pages light on phones.
 */
export const PDF_LIB_LOAD_ERROR =
  'Part of this tool could not be loaded. Check your connection, reload the page and try again.';

class PdfLibLoadError extends Error {
  constructor() {
    super(PDF_LIB_LOAD_ERROR);
    this.name = 'PdfLibLoadError';
  }
}

export async function loadPdfLib(): Promise<typeof import('pdf-lib')> {
  try {
    return await import('pdf-lib');
  } catch {
    throw new PdfLibLoadError();
  }
}

/** The load error when that is what failed, otherwise the tool's own message. */
export function pdfErrorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.name === 'PdfLibLoadError' ? err.message : fallback;
}
