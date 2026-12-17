'use client';

import React, { useState } from 'react';
import { decodeJwtParts, verifyJwtHmac } from '@/lib/m1a/jwt';
import { ShieldCheck } from 'lucide-react';

export function JwtDecoderClient() {
  const [token, setToken] = useState('');
  const [secret, setSecret] = useState('');
  const [verifyResult, setVerifyResult] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  let decoded: ReturnType<typeof decodeJwtParts> | null = null;
  let decodeError: string | null = null;
  if (token.trim()) {
    try {
      decoded = decodeJwtParts(token);
    } catch (e) {
      decodeError = e instanceof Error ? e.message : 'Invalid JWT';
    }
  }

  const handleVerify = async () => {
    setVerifyResult(null);
    setVerifyError(null);
    try {
      const res = await verifyJwtHmac(token, secret);
      setVerifyResult(
        res.valid
          ? `Valid ${res.alg} signature (verified locally via WebCrypto).`
          : `Invalid ${res.alg} signature (token or secret mismatch).`
      );
    } catch (e) {
      setVerifyError(e instanceof Error ? e.message : 'Verification failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
        <span>
          Privacy Guarantee: Tokens and HMAC secrets never leave your browser; verification runs locally via WebCrypto with zero analytics capture.
        </span>
      </div>

      <div>
        <label htmlFor="jwt-token-input" className="mb-1 block text-xs font-bold text-ink">JWT Token (Limit: 1 MB)</label>
        <textarea
          id="jwt-token-input"
          value={token}
          onChange={(e) => {
            setToken(e.target.value);
            setVerifyResult(null);
          }}
          rows={4}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
          className="w-full rounded-2xl border border-slate-200 p-3 font-mono text-xs outline-none focus:border-brand-600"
        />
      </div>

      {decodeError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{decodeError}</p>}

      {decoded && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-1 text-xs font-bold uppercase text-ink-muted">Header</div>
            <pre className="overflow-auto font-mono text-xs">{JSON.stringify(decoded.header, null, 2)}</pre>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-1 text-xs font-bold uppercase text-ink-muted">Payload</div>
            <pre className="overflow-auto font-mono text-xs">{JSON.stringify(decoded.payload, null, 2)}</pre>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
        <input
          type="password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          spellCheck={false}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          placeholder="HMAC secret (HS256 / HS384 / HS512)..."
          aria-label="HMAC secret"
          className="min-w-[240px] flex-1 rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs outline-none focus:border-brand-600"
        />
        <button
          type="button"
          onClick={handleVerify}
          disabled={!token.trim() || !secret}
          className="rounded-full bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-40"
        >
          Verify HMAC Locally
        </button>
      </div>
      {verifyResult && <p aria-live="polite" className="rounded-xl bg-brand-50 p-3 text-xs font-bold text-brand-700">{verifyResult}</p>}
      {verifyError && <p role="alert" aria-live="polite" className="rounded-xl bg-red-50 p-3 text-xs font-medium text-red-700">{verifyError}</p>}
    </div>
  );
}
