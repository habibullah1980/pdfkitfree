'use client';

import React, { useState } from 'react';
import { convertNumberBase } from '@/lib/m1a-utils';

export function UnitConverterClient() {
  const [raw, setRaw] = useState('255');
  const [fromBase, setFromBase] = useState<2 | 8 | 10 | 16>(10);
  const [toBase, setToBase] = useState<2 | 8 | 10 | 16>(16);

  let result = '';
  let error: string | null = null;
  try {
    result = convertNumberBase(raw, fromBase, toBase);
  } catch (e) {
    error = e instanceof Error ? e.message : 'Invalid number';
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-ink">Value (Arbitrary Precision)</label>
          <input value={raw} onChange={(e) => setRaw(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-brand-600" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-ink">From Base</label>
          <select value={fromBase} onChange={(e) => setFromBase(Number(e.target.value) as 2 | 8 | 10 | 16)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value={2}>Binary (2)</option>
            <option value={8}>Octal (8)</option>
            <option value={10}>Decimal (10)</option>
            <option value={16}>Hexadecimal (16)</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-ink">To Base</label>
          <select value={toBase} onChange={(e) => setToBase(Number(e.target.value) as 2 | 8 | 10 | 16)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
            <option value={2}>Binary (2)</option>
            <option value={8}>Octal (8)</option>
            <option value={10}>Decimal (10)</option>
            <option value={16}>Hexadecimal (16)</option>
          </select>
        </div>
      </div>
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="text-xs font-bold uppercase text-ink-muted">Result (Base {toBase})</div>
          <div className="mt-1 break-all font-mono text-lg font-bold text-brand-600">{result || '—'}</div>
        </div>
      )}
    </div>
  );
}
