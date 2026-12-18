'use client';

import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import { assertFileLimit, M1A_LIMITS } from '@/lib/m1a/limits';
import { rowsToSafeCsv } from '@/lib/m1a/csv';

export function CsvToolkitClient() {
  const [rows, setRows] = useState<string[][]>([]);
  const [filter, setFilter] = useState('');
  const deferredFilter = useDeferredValue(filter);
  const [neutralizeCsv, setNeutralizeCsv] = useState(true);
  const [parsing, setParsing] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parserRef = useRef<Papa.Parser | null>(null);
  const parseIdRef = useRef(0);
  const cancelledParseIdRef = useRef<number | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      parseIdRef.current += 1;
      parserRef.current?.abort();
      parserRef.current = null;
    };
  }, []);

  const handleFile = (file: File | null) => {
    if (!file) return;
    parserRef.current?.abort();
    parserRef.current = null;

    const currentParseId = ++parseIdRef.current;
    cancelledParseIdRef.current = null;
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
          if (!mountedRef.current || parseIdRef.current !== currentParseId || cancelledParseIdRef.current === currentParseId) {
            parser.abort();
            return;
          }
          parserRef.current = parser;
          if (Array.isArray(res?.data)) {
            collected.push(res.data);
          }
        },
        complete: (results) => {
          if (!mountedRef.current || parseIdRef.current !== currentParseId) {
            return;
          }
          parserRef.current = null;
          setParsing(false);

          const wasAborted = Boolean(results?.meta?.aborted) || cancelledParseIdRef.current === currentParseId;
          if (wasAborted) {
            setCancelled(true);
            setRows([]);
            return;
          }
          if (results?.errors && results.errors.length > 0 && collected.length === 0) {
            setError(results.errors[0].message || 'Failed to parse CSV file.');
            return;
          }
          setRows(collected);
        },
        error: (err) => {
          if (!mountedRef.current || parseIdRef.current !== currentParseId) {
            return;
          }
          parserRef.current = null;
          setParsing(false);
          setError(err?.message || 'Failed to parse CSV file.');
        },
      });
    } catch (e) {
      setParsing(false);
      setError(e instanceof Error ? e.message : 'Failed to parse CSV');
    }
  };

  const handleCancel = () => {
    cancelledParseIdRef.current = parseIdRef.current;
    parserRef.current?.abort();
    parserRef.current = null;
    setParsing(false);
    setCancelled(true);
    setRows([]);
  };

  const headerRow = rows.length > 0 ? rows[0] : null;

  const matchingDataRows = useMemo(() => {
    if (rows.length <= 1) return [];
    const dataRows = rows.slice(1);
    if (!deferredFilter.trim()) return dataRows;
    const q = deferredFilter.toLowerCase();
    return dataRows.filter((r) => r.some((c) => String(c).toLowerCase().includes(q)));
  }, [rows, deferredFilter]);

  const previewDataRows = useMemo(() => matchingDataRows.slice(0, 100), [matchingDataRows]);

  const exportJson = () => {
    if (!headerRow || cancelled || parsing) return;
    const toJsonValue = (raw: string): string | number => {
      const trimmed = raw.trim();
      if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(trimmed)) {
        const num = Number(trimmed);
        if (Number.isFinite(num) && trimmed.replace(/[-.]/g, '').length <= 15) {
          return num;
        }
      }
      return raw;
    };
    const data = matchingDataRows.map((r) =>
      Object.fromEntries(headerRow.map((h, i) => [h || `col_${i}`, toJsonValue(r[i] ?? '')]))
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
    if (!headerRow || cancelled || parsing) return;
    const csv = rowsToSafeCsv([headerRow, ...matchingDataRows], neutralizeCsv);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'filtered.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalDataCount = Math.max(0, rows.length - 1);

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
          placeholder="Filter data rows..."
          aria-label="Filter CSV rows"
          className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-brand-600"
        />
        <label className="flex items-center gap-1.5 text-xs text-ink">
          <input type="checkbox" checked={neutralizeCsv} onChange={(e) => setNeutralizeCsv(e.target.checked)} />
          Neutralize CSV formulas (=, +, -, @)
        </label>
        <div className="ml-auto flex gap-2">
          <button type="button" onClick={exportCsv} disabled={!headerRow || parsing || cancelled} className="rounded-full border border-slate-300 px-4 py-1.5 text-xs font-bold text-ink disabled:opacity-40">
            Export CSV
          </button>
          <button type="button" onClick={exportJson} disabled={!headerRow || parsing || cancelled} className="rounded-full bg-brand-600 px-4 py-1.5 text-xs font-bold text-white disabled:opacity-40">
            Export All JSON ({matchingDataRows.length} rows)
          </button>
        </div>
      </div>

      <div aria-live="polite" className="text-xs text-ink-muted">
        {parsing && 'Parsing CSV in background Web Worker...'}
        {cancelled && 'CSV parsing was cancelled. Re-upload to export complete data.'}
        {!parsing && !cancelled && headerRow && `Loaded ${totalDataCount} data rows (${matchingDataRows.length} matching; showing up to 100 in table preview).`}
      </div>

      {error && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}

      <div className="max-h-96 overflow-auto rounded-2xl border border-slate-200">
        {headerRow ? (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-100 font-bold">
                {headerRow.map((h, j) => (
                  <th key={j} className="px-3 py-1.5">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {previewDataRows.map((r, i) => (
                <tr key={i} className="border-t border-slate-100">
                  {headerRow.map((_, j) => (
                    <td key={j} className="px-3 py-1.5">{r[j] ?? ''}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-center text-xs text-ink-muted">Upload a CSV file (up to 50 MB) to inspect, filter, and export all rows to JSON.</p>
        )}
      </div>
    </div>
  );
}
