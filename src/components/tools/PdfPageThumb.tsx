'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist';
import { openPdfDocument } from '@/lib/pdfjs-client';

const WIDTH = 260;

/** Opens the file once for all its page pictures. `null` until it is open, or when it cannot be shown. */
export function usePdfPages(file: File | null): PDFDocumentProxy | null {
  const [doc, setDoc] = useState<PDFDocumentProxy | null>(null);
  useEffect(() => {
    if (!file) return;
    let stale = false;
    let opened: PDFDocumentProxy | null = null;
    void (async () => {
      try {
        opened = await openPdfDocument(await file.arrayBuffer());
        if (stale) await opened.destroy();
        else setDoc(opened);
      } catch {
        // Without pictures the tiles still show the page numbers.
      }
    })();
    return () => {
      stale = true;
      setDoc(null);
      void opened?.destroy().catch(() => undefined);
    };
  }, [file]);
  return doc;
}

async function drawPage(doc: PDFDocumentProxy, pageNumber: number): Promise<string> {
  const page = await doc.getPage(pageNumber);
  const viewport = page.getViewport({ scale: WIDTH / page.getViewport({ scale: 1 }).width });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvasContext: canvas.getContext('2d')!, viewport }).promise;
  page.cleanup();
  // A small JPG takes far less memory than a canvas, which matters with hundreds of pages.
  const url = canvas.toDataURL('image/jpeg', 0.8);
  canvas.width = canvas.height = 0;
  return url;
}

/** A small picture of one page. It is drawn when the tile comes into view. */
export function PdfPageThumb({ doc, pageNumber }: { doc: PDFDocumentProxy | null; pageNumber: number }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    setSrc(null);
    const box = boxRef.current;
    if (!doc || !box) return;
    let stale = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        drawPage(doc, pageNumber).then(
          (url) => !stale && setSrc(url),
          () => undefined
        );
      },
      { rootMargin: '300px' }
    );
    observer.observe(box);
    return () => {
      stale = true;
      observer.disconnect();
    };
  }, [doc, pageNumber]);

  return (
    <span ref={boxRef} className="flex h-40 w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 p-1.5 text-2xl font-bold text-ink-muted">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" draggable={false} className="max-h-full max-w-full bg-[#fff] shadow-sm" />
      ) : (
        <span aria-hidden="true">{pageNumber}</span>
      )}
    </span>
  );
}
