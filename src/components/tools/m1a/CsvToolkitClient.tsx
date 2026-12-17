'use client';

import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import { assertFileLimit, M1A_LIMITS, neutralizeCsvCell } from '@/lib/m1a-utils';

export function CsvToolkitClient() {
  const [rows, setRows] = useState<string[][]>([]);
  const [filter, setFilter] = useState('');
  const [neutralize, setNeutralize] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleFile = (file: File | null) => {
    if (!file) return;
    setError(null);
    try {
      assertFileLimit(file.size, M1A_LIMITS.CSV_BYTES, 'CSV file');
      const collected: string[][] = [];
      Papa.parse<string[]>(file, {
        worker: false,
        skipEmptyLines: true,
        step: (res) => {
          if (collected.length < 5000) collected.push(res.data);
        },
        complete: () => setRows(collected),
        error: (err) => setError(err.message),
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to parse CSV');
    }
  };

  const filtered = useMemo(() => {
    if (!filter.trim()) return rows.slice(0, 100);
    const q = filter.toLowerCase();
    return rows.filter((r) => r.some((c) => String(c).toLowerCase().includes(q))).slice(0, 100);
  }, [rows, filter]);

  const exportJson = () => {
    if (rows.length === 0) return;
    const [header, ...body] = rows;
    const data = body.map((r) =>
      Object.fromEntries(header.map((h, i) => [h || `col_${i}`, neutralize ? neutralizeCsvCell(r[i] ?? '') : (r[i] ?? '')]))
    );
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input type="file" accept=".csv,text/csv" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} className="text-xs" />
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter rows..."
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-brand-600"
        />
        <label className="flex items-center gap-1.5 text-xs text-ink">
          <input type="checkbox" checked={neutralize} onChange={(e) => setNeutralize(e.target.checked)} />
          Neutralize formulas (=, +, -, @)
        </label>
        <button type="button" onClick={exportJson} disabled={rows.length === 0} className="ml-auto rounded-full bg-brand-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40">
          Export JSON
        </button>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <div className="max-h-96 overflow-auto rounded-2xl border border-slate-200">
        {filtered.length > 0 ? (
          <table className="w-full text-left text-xs">
            <tbody>
              {filtered.map((r, i) => (
                <tr key={i} className={i === 0 ? 'bg-slate-100 font-bold' : 'border-t border-slate-100'}>
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-1.5">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-center text-xs text-ink-muted">Upload a CSV file (up to 250 MB) to inspect, filter, and convert to JSON.</p>
        )}
      </div>
    </div>
  );
}
