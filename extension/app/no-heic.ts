/** Stands in for the site's HEIC decoder, which the extension leaves out. */
export async function heicTo(): Promise<ImageBitmap> {
  throw new Error('HEIC photos are not supported here.');
}
