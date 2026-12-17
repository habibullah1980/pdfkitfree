'use client';

import React, { useState } from 'react';
import { assertFileLimit, generateInvoicePdfBytes, M1A_LIMITS, type InvoiceLineItem } from '@/lib/m1a-utils';

export function InvoiceGeneratorClient() {
  const [invoiceNumber, setInvoiceNumber] = useState('INV-1001');
  const [issueDate, setIssueDate] = useState('2026-12-17');
  const [fromName, setFromName] = useState('Acme Studio');
  const [toName, setToName] = useState('Client Corp');
  const [currency, setCurrency] = useState('USD');
  const [taxPercent, setTaxPercent] = useState(0);
  const [items, setItems] = useState<InvoiceLineItem[]>([{ description: 'Consulting Services', quantity: 2, unitPrice: 150 }]);
  const [warning, setWarning] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLogoCheck = (file: File | null) => {
    setError(null);
    if (!file) return;
    try {
      assertFileLimit(file.size, M1A_LIMITS.INVOICE_LOGO_BYTES, 'Logo image');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Logo too large');
    }
  };

  const handleDownload = async () => {
    setError(null);
    setWarning(null);
    try {
      const { bytes, hadUnsupportedChars } = await generateInvoicePdfBytes({
        invoiceNumber,
        issueDate,
        fromName,
        toName,
        currency,
        taxPercent,
        items,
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
        <input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} placeholder="Invoice #" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input value={issueDate} onChange={(e) => setIssueDate(e.target.value)} placeholder="Date" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="From" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input value={toName} onChange={(e) => setToName(e.target.value)} placeholder="Bill To" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input value={currency} onChange={(e) => setCurrency(e.target.value)} placeholder="Currency" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input type="number" value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} placeholder="Tax %" className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
      </div>

      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="grid grid-cols-12 gap-2">
            <input
              value={item.description}
              onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it)))}
              className="col-span-6 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
            <input
              type="number"
              value={item.quantity}
              onChange={(e) => setItems(items.map((it, i) => (i === idx ? { ...it, quantity: Number(e.target.value) } : it)))}
              className="col-span-3 rounded-xl border border-slate-200 px-3 py-1.5 text-xs"
            />
            <input
              type="number"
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

      <div className="flex flex-wrap items-center gap-3">
        <label className="text-xs text-ink-muted">
          Optional Logo (&le; 5 MB):
          <input type="file" accept="image/*" onChange={(e) => handleLogoCheck(e.target.files?.[0] ?? null)} className="ml-2 text-xs" />
        </label>
        <button type="button" onClick={handleDownload} className="ml-auto rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Generate Invoice PDF
        </button>
      </div>

      {warning && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{warning}</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
    </div>
  );
}
