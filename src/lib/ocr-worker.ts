/** Starts the OCR engine. Everything is served from this site (see scripts/copy-ocr-assets.mjs). */
export async function createOcrWorker(onProgress: (fraction: number) => void, languages = 'eng') {
  const { createWorker, OEM } = await import('tesseract.js');
  return createWorker(languages, OEM.LSTM_ONLY, {
    workerPath: '/tesseract/worker.min.js',
    corePath: '/tesseract',
    langPath: '/tesseract',
    workerBlobURL: false,
    logger: (m: { status: string; progress: number }) => {
      if (m.status === 'recognizing text') onProgress(m.progress);
    },
  });
}

export type OcrWorker = Awaited<ReturnType<typeof createOcrWorker>>;
