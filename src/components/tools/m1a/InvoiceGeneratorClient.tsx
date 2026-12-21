'use client';

import React, { useEffect, useState } from 'react';
import { assertFileLimit, M1A_LIMITS } from '@/lib/m1a/limits';
import { generateInvoicePdfBytes, type InvoiceLineItem } from '@/lib/m1a/invoice';

function getLocalDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function InvoiceGeneratorClient() {
  const [invoiceNumber, setInvoiceNumber] = useState('INV-1001');
  const [issueDate, setIssueDate] = useState('');
  const [fromName, setFromName] = useState('Acme Studio');
  const [toName, setToName] = useState('Client Corp');
  const [currency, setCurrency] = useState('USD');
  const [taxPercent, setTaxPercent] = useState(0);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<InvoiceLineItem[]>([{ description: 'Consulting Services', quantity: 2, unitPrice: 150 }]);
  const [logoBytes, setLogoBytes] = useState<Uint8Array | undefined>(undefined);
  const [logoType, setLogoType] = useState<'png' | 'jpg' | undefined>(undefined);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIssueDate(getLocalDateString());
  }, []);

  const handleLogoSelect = async (file: File | null) => {
    setError(null);
    if (!file) {
      setLogoBytes(undefined);
      setLogoType(undefined);
      setLogoName(null);
      return;
    }
    try {
      assertFileLimit(file.size, M1A_LIMITS.INVOICE_LOGO_BYTES, 'Logo image');
      const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);
      const isJpg = file.type === 'image/jpeg' || file.type === 'image/jpg' || /\.jpe?g$/i.test(file.name);
      if (!isPng && !isJpg) {
        throw new Error('Logo must be a PNG or JPG image.');
      }
      const bytes = new Uint8Array(await file.arrayBuffer());
      setLogoBytes(bytes);
      setLogoType(isPng ? 'png' : 'jpg');
      setLogoName(file.name);
    } catch (e) {
      setLogoBytes(undefined);
      setLogoType(undefined);
      setLogoName(null);
      setError(e instanceof Error ? e.message : 'Invalid logo image');
    }
  };

  const handleDownload = async () => {
    setError(null);
    setWarning(null);
    try {
      const { bytes, hadUnsupportedChars } = await generateInvoicePdfBytes({
        invoiceNumber,
        issueDate: issueDate || getLocalDateString(),
        fromName,
        toName,
        currency,
        taxPercent,
        notes,
        items,
        logoBytes,
        logoType,
      });
      if (hadUnsupportedChars) {
        setWarning('Some non-Latin characters are not supported by standard PDF Helvetica font and were replaced with "?".');
      }
      const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoiceNumber || 'invoice'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate invoice PDF');
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <input aria-label="Invoice number" value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice #" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input aria-label="Issue date" type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input aria-label="From name" value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="From" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input aria-label="Bill to name" value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Bill To" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input aria-label="Currency" value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Currency (e.g. USD, EUR, €)" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input aria-label="Tax percent" type="number" min={0} max={100} step="any" value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} placeholder="Tax %" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2">
            <input
              aria-label={`Item ${idx + 1} description`}
              value={item.description}
              onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))}
              className="col-span-6 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
            <input
              aria-label={`Item ${idx + 1} quantity`}
              type="number"
              min={0}
              step="any"
              value={item.quantity}
              onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, quantity: Number(e.target.value) } : it)))}
              className="col-span-3 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
            <input
              aria-label={`Item ${idx + 1} unit price`}
              type="number"
              min={0}
              step="any"
              value={item.unitPrice}
              onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, unitPrice: Number(e.target.value) } : it)))}
              className="col-span-3 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
          </div>
        ))}
        <button
          type="button"
          onClick={() => setItems([...items, { description: 'Item', quantity: 1, unitPrice: 50 }])}
          className="text-xs font-bold text-brand-600 hover:underline"
        >
          + Add Line Item
        </button>
      </div>

      <textarea
        aria-label="Invoice notes"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        rows={2}
        placeholder="Optional payment terms or notes..."
        className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none focus:border-brand-600"
      />

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs text-ink-muted">
          Optional Logo (PNG/JPG &le; 5 MB):
          <input type="file" accept="image/png,image/jpeg,.png,.jpg,.jpeg" onChange={(e) => void handleLogoSelect(e.target.files?.[0] ?? null)} className="ml-2 text-xs" />
        </label>
        {logoName && <span className="text-xs font-semibold text-emerald-700">Embedded: {logoName}</span>}
        <button type="button" onClick={() => void handleDownload()} className="ml-auto rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Generate Invoice PDF
        </button>
      </div>

      {warning && <p aria-live="polite" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{warning}</p>}
      {error && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
