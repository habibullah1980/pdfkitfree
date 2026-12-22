'use client';

import React, { useEffect, useRef, useState } from 'react';
import JSZip from 'jszip';
import { Upload, Paperclip, Download, AlertCircle, Loader2, Archive } from 'lucide-react';
import { extractPdfAttachments, type ExtractedPdfAttachment } from '@/lib/pdf-phase1';

interface AttachmentItem extends ExtractedPdfAttachment {
  url: string;
}

export function ExtractAttachmentsTool() {
  const [file, setFile] = useState<File | null>(null);
  const [items, setItems] = useState<AttachmentItem[]>([]);
  const [zipUrl, setZipUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const urlsRef = useRef<string[]>([]);

  const revokeAll = () => {
    for (const u of urlsRef.current) URL.revokeObjectURL(u);
    urlsRef.current = [];
  };

  useEffect(() => {
    return () => revokeAll();
  }, []);

  const handleFile = async (selected: File | null) => {
    if (!selected) return;
    setErrorMessage(null);
    revokeAll();
    setItems([]);
    setZipUrl(null);
    if (!selected.type.includes('pdf') && !selected.name.toLowerCase().endsWith('.pdf')) {
      setErrorMessage('Please upload a valid PDF file.');
      return;
    }

    setIsProcessing(true);
    try {
      const buf = await selected.arrayBuffer();
      const extracted = await extractPdfAttachments(buf);
      const nextUrls: string[] = [];

      const mapped: AttachmentItem[] = extracted.map((att) => {
        const blob = new Blob([att.data as BlobPart]);
        const url = URL.createObjectURL(blob);
        nextUrls.push(url);
        return { ...att, url };
      });

      let nextZipUrl: string | null = null;
      if (mapped.length > 0) {
        const zip = new JSZip();
        const usedNames = new Map<string, number>();
        mapped.forEach((att) => {
          const count = usedNames.get(att.name) ?? 0;
          usedNames.set(att.name, count + 1);
          const zipName = count === 0 ? att.name : `${count}-${att.name}`;
          zip.file(zipName, att.data);
        });
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        nextZipUrl = URL.createObjectURL(zipBlob);
        nextUrls.push(nextZipUrl);
      }

      urlsRef.current = nextUrls;
      setFile(selected);
      setItems(mapped);
      setZipUrl(nextZipUrl);
    } catch {
      setErrorMessage('Failed to inspect PDF attachments.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0] || null);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center transition hover:border-brand-500 hover:bg-brand-50/40"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
        />
        {isProcessing ? (
          <Loader2 className="mb-3 h-10 w-10 animate-spin text-brand-600" />
        ) : (
          <Upload className="mb-3 h-10 w-10 text-brand-600" />
        )}
        <p className="text-base font-bold text-slate-800">
          {file ? file.name : 'Drop a PDF here or click to scan for attachments'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Extracts embedded portfolio files and file attachment annotations locally in your browser
        </p>
      </div>

      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {file && !isProcessing && (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Paperclip className="h-5 w-5 text-brand-600" />
              <h2 className="text-lg font-bold text-slate-900">
                Embedded Attachments ({items.length})
              </h2>
            </div>

            {zipUrl && items.length > 1 && (
              <a
                href={zipUrl}
                download={file.name.replace(/\.pdf$/i, '') + '-attachments.zip'}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                <Archive className="h-3.5 w-3.5" />
                Download All as ZIP
              </a>
            )}
          </div>

          {items.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              No embedded files or file attachment annotations were found in this PDF.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
              {items.map((item) => (
                <li key={item.url} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-bold text-slate-900">{item.name}</div>
                    <div className="text-xs text-slate-500">
                      {(item.sizeBytes / 1024).toFixed(1)} KB
                      {item.description ? ` • ${item.description}` : ''}
                    </div>
                  </div>
                  <a
                    href={item.url}
                    download={item.name}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-teal-700"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
