'use client';

import React, { useEffect, useRef, useState } from 'react';
import { openPdfDocument } from '@/lib/pdfjs-client';

/** Shows the first pages of a finished PDF as pictures, so people see exactly what they will get. */
export function PdfPreview({ bytes, maxPages = 3 }: { bytes: Uint8Array; maxPages?: number }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(0);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stale = false;
    void (async () => {
      let doc: Awaited<ReturnType<typeof openPdfDocument>> | null = null;
      try {
        doc = await openPdfDocument(bytes);
        const drawn: HTMLCanvasElement[] = [];
        for (let i = 1; i <= Math.min(maxPages, doc.numPages) && !stale; i++) {
          const page = await doc.getPage(i);
          const viewport = page.getViewport({ scale: 1000 / page.getViewport({ scale: 1 }).width });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.className = 'block h-auto w-full rounded-lg border border-slate-200 bg-[#fff]';
          canvas.setAttribute('role', 'img');
          canvas.setAttribute('aria-label', `Page ${i} of the PDF`);
          await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
          drawn.push(canvas);
        }
        if (stale) return;
        // Swapped in one step, so the old pages stay visible until the new ones are ready.
        boxRef.current?.replaceChildren(...drawn);
        setPages(doc.numPages);
        setFailed(false);
      } catch {
        if (!stale) setFailed(true);
      } finally {
        await doc?.destroy().catch(() => undefined);
      }
    })();
    return () => {
      stale = true;
    };
  }, [bytes, maxPages]);

  return (
    <div>
      {pages === 0 && !failed && <p className="py-20 text-center text-sm text-ink-muted">Drawing the preview…</p>}
      <div ref={boxRef} className="space-y-4" />
      {failed && <p className="text-sm text-ink-muted">The preview could not be shown. Your PDF can still be downloaded.</p>}
      {pages > maxPages && <p className="mt-3 text-center text-sm text-ink-muted">The first {maxPages} of {pages} pages are shown.</p>}
    </div>
  );
}
