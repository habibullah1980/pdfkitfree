'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { assertFileLimit, M1A_LIMITS } from '@/lib/m1a/limits';
import { rowsToSafeCsv } from '@/lib/m1a/csv';

export function CsvToolkitClient() {
  const [rows, setRows] = useState<string[][]>([]);
  const [filter, setFilter] = useState('');
  const [neutralizeCsv, setNeutralizeCsv] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const parserRef = useRef<Papa.Parser | null>(null);

  useEffect(() => {
    return () => {
      parserRef.current?.abort();
    };
  }, []);

  const handleFile = (file: File | null) => {
    if (!file) return;
    parserRef.current?.abort();
    setError(null);
    setCancelled(false);
    setRows([]);
    try {
      assertFileLimit(file.size, M1A_LIMITS.CSV_BYTES, 'CSV file');
      setParsing(true);
      const collected: string[][] = [];
      Papa.parse<string[]>(file, {
        worker: true,
        skipEmptyLines: true,
        step: (res, parser) => {
          parserRef.current = parser;
          collected.push(res.data);
        },
        complete: (results) => {
          parserRef.current = null;
          setParsing(false);
          if (results.meta.aborted) {
            setCancelled(true);
            return;
          }
          setRows(collected);
        },
        error: (err) => {
          parserRef.current = null;
          setParsing(false);
          setError(err.message);
        },
      });
    } catch (e) {
      setParsing(false);
      setError(e instanceof Error ? e.message : 'Failed to parse CSV');
    }
  };

  const handleCancel = () => {
    parserRef.current?.abort();
    setParsing(false);
    setCancelled(true);
  };

  const matchingRows = useMemo(() => {
    if (!filter.trim()) return rows;
    const q = filter.toLowerCase();
    return rows.filter((r) => r.some((c) => String(c).toLowerCase().includes(q)));
  }, [rows, filter]);

  const previewRows = useMemo(() => matchingRows.slice(0, 100), [matchingRows]);

  const exportJson = () => {
    if (rows.length === 0 || cancelled || parsing) return;
    const [header, ...body] = matchingRows;
    if (!header) return;
    // B6: Export ALL parsed/matched rows to JSON without spreadsheet formula neutralization,
    // preserving negative numbers and exact values.
    const data = body.map((r) =>
      Object.fromEntries(header.map((h, i) => [h || `col_${i}`, r[i] ?? '']))
    );
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportCsv = () => {
    if (rows.length === 0 || cancelled || parsing) return;
    const csv = rowsToSafeCsv(matchingRows, neutralizeCsv);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'filtered.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input type="file" accept=".csv,text/csv" aria-label="Select CSV file" onChange={(e) => handleFile(e.target.files?.[0] ?? null)} className="text-xs" />
        {parsing && (
          <button type="button" onClick={handleCancel} className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-red-700">
            Cancel Parse
          </button>
        )}
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter rows..."
          aria-label="Filter CSV rows"
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-brand-600"
        />
        <label className="flex items-center gap-1.5 text-xs text-ink">
          <input type="checkbox" checked={neutralizeCsv} onChange={(e) => setNeutralizeCsv(e.target.checked)} />
          Neutralize CSV formulas (=, +, -, @)
        </label>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={exportCsv} disabled={rows.length === 0 || parsing || cancelled} className="rounded-full border border-slate-300 px-4 py-1.5 text-xs font-bold text-ink disabled:opacity-40">
            Export CSV
          </button>
          <button type="button" onClick={exportJson} disabled={rows.length === 0 || parsing || cancelled} className="rounded-full bg-brand-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40">
            Export All JSON ({Math.max(0, matchingRows.length - 1)} rows)
          </button>
        </div>
      </div>

      <div aria-live="polite" className="text-xs text-ink-muted">
        {parsing && 'Parsing CSV in background Web Worker...'}
        {cancelled && 'CSV parsing was cancelled. Re-upload to export complete data.'}
        {!parsing && !cancelled && rows.length > 0 && `Loaded ${rows.length} rows (showing up to 100 in table preview).`}
      </div>

      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

      <div className="max-h-96 overflow-auto rounded-2xl border border-slate-200">
        {previewRows.length > 0 ? (
          <table className="w-full text-left text-xs">
            <tbody>
              {previewRows.map((r, i) => (
                <tr key={i} className={i === 0 ? 'bg-slate-100 font-bold' : 'border-t border-slate-100'}>
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-1.5">{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-center text-xs text-ink-muted">Upload a CSV file (up to 250 MB) to inspect, filter, and export all rows to JSON.</p>
        )}
      </div>
    </div>
  );
}
