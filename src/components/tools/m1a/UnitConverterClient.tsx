'use client';

import React, { useState } from 'react';
import { convertNumberBase, convertUnit, UNIT_OPTIONS, type UnitCategory } from '@/lib/m1a/unit-converter';

type Mode = UnitCategory | 'base';

export function UnitConverterClient() {
  const [mode, setMode] = useState<Mode>('length');

  // Physical unit state
  const [unitVal, setUnitVal] = useState('1');
  const [fromUnit, setFromUnit] = useState('km');
  const [toUnit, setToUnit] = useState('mi');

  // Number base state
  const [rawBase, setRawBase] = useState('255');
  const [fromBase, setFromBase] = useState<2 | 8 | 10 | 16>(10);
  const [toBase, setToBase] = useState<2 | 8 | 10 | 16>(16);

  const handleModeChange = (next: Mode) => {
    setMode(next);
    if (next !== 'base') {
      const opts = UNIT_OPTIONS[next];
      setFromUnit(opts[0]);
      setToUnit(opts[1] ?? opts[0]);
    }
  };

  let result = '';
  let error: string | null = null;
  try {
    if (mode === 'base') {
      result = convertNumberBase(rawBase, fromBase, toBase);
    } else {
      const num = Number(unitVal);
      if (unitVal.trim() === '' || !Number.isFinite(num)) {
        throw new Error('Please enter a valid number.');
      }
      const converted = convertUnit(num, mode, fromUnit, toUnit);
      result = `${Number(converted.toPrecision(10))} ${toUnit}`;
    }
  } catch (e) {
    error = e instanceof Error ? e.message : 'Invalid input';
  }

  return (
    <div className="space-y-5">
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Converter category"
        onKeyDown={(e) => {
          const modes: Mode[] = ['length', 'weight', 'temperature', 'data', 'base'];
          const idx = modes.indexOf(mode);
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            handleModeChange(modes[(idx + 1) % modes.length]);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            handleModeChange(modes[(idx - 1 + modes.length) % modes.length]);
          } else if (e.key === 'Home') {
            e.preventDefault();
            handleModeChange(modes[0]);
          } else if (e.key === 'End') {
            e.preventDefault();
            handleModeChange(modes[modes.length - 1]);
          }
        }}
      >
        {(
          [
            ['length', 'Length'],
            ['weight', 'Weight'],
            ['temperature', 'Temperature'],
            ['data', 'Data Size'],
            ['base', 'Number Base (Bin/Oct/Dec/Hex)'],
          ] as [Mode, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            tabIndex={mode === id ? 0 : -1}
            aria-selected={mode === id}
            onClick={() => handleModeChange(id)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              mode === id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === 'base' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="base-value" className="mb-1 block text-xs font-bold text-ink">Value (Arbitrary Precision)</label>
            <input id="base-value" value={rawBase} onChange={(e) => setRawBase(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-brand-600" />
          </div>
          <div>
            <label htmlFor="base-from" className="mb-1 block text-xs font-bold text-ink">From Base</label>
            <select id="base-from" value={fromBase} onChange={(e) => setFromBase(Number(e.target.value) as 2 | 8 | 10 | 16)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value={2}>Binary (2)</option>
              <option value={8}>Octal (8)</option>
              <option value={10}>Decimal (10)</option>
              <option value={16}>Hexadecimal (16)</option>
            </select>
          </div>
          <div>
            <label htmlFor="base-to" className="mb-1 block text-xs font-bold text-ink">To Base</label>
            <select id="base-to" value={toBase} onChange={(e) => setToBase(Number(e.target.value) as 2 | 8 | 10 | 16)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value={2}>Binary (2)</option>
              <option value={8}>Octal (8)</option>
              <option value={10}>Decimal (10)</option>
              <option value={16}>Hexadecimal (16)</option>
            </select>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="unit-value" className="mb-1 block text-xs font-bold text-ink">Value</label>
            <input id="unit-value" type="number" step="any" value={unitVal} onChange={(e) => setUnitVal(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-sm outline-none focus:border-brand-600" />
          </div>
          <div>
            <label htmlFor="unit-from" className="mb-1 block text-xs font-bold text-ink">From Unit</label>
            <select id="unit-from" value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {UNIT_OPTIONS[mode].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="unit-to" className="mb-1 block text-xs font-bold text-ink">To Unit</label>
            <select id="unit-to" value={toUnit} onChange={(e) => setToUnit(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              {UNIT_OPTIONS[mode].map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div aria-live="polite">
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-bold uppercase text-ink-muted">Converted Result</div>
            <div className="mt-1 break-all font-mono text-lg font-bold text-brand-600">{result || '—'}</div>
          </div>
        )}
      </div>
    </div>
  );
}
