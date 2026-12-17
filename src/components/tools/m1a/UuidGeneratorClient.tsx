'use client';

import React, { useState } from 'react';
import { generateCryptoTokens, type TokenKind } from '@/lib/m1a-utils';

export function UuidGeneratorClient() {
  const [kind, setKind] = useState<TokenKind>('uuid-v4');
  const [count, setCount] = useState(5);
  const [tokens, setTokens] = useState<string[]>(() => generateCryptoTokens('uuid-v4', 5));
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    setError(null);
    try {
      setTokens(generateCryptoTokens(kind, count));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Generation failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select value={kind} onChange={(e) => setKind(e.target.value as TokenKind)} className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold">
          <option value="uuid-v4">UUID v4 (Random)</option>
          <option value="uuid-v7">UUID v7 (Time-Ordered)</option>
          <option value="nanoid">Nano ID (21 chars)</option>
          <option value="hex-32">256-bit Hex Token</option>
        </select>
        <input
          type="number"
          min={1}
          max={10000}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          aria-label="Number of tokens"
          className="w-28 rounded-xl border border-slate-300 px-3 py-2 text-xs"
        />
        <button type="button" onClick={handleGenerate} className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700">
          Generate (CSPRNG)
        </button>
        <span className="ml-auto text-xs text-ink-muted">Max batch: 10,000</span>
      </div>
      {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{error}</p>}
      <textarea
        readOnly
        value={tokens.join('\n')}
        rows={10}
        aria-label="Generated tokens"
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs outline-none"
      />
    </div>
  );
}
