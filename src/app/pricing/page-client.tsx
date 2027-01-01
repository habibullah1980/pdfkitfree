'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, Check, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { PUBLIC_PLANS, formatClipLimit, formatSizeLimit, getPlan, type PlanConfig, type PlanLimits } from '@/lib/plans';
import { loadPaddle, type BillingConfig } from '@/lib/paddle-checkout';
import { REFUND_DAYS } from '@/lib/legal';

const PRO = getPlan('pro');
const YEARLY_SAVING = Math.round((1 - PRO.yearlyPrice / (PRO.monthlyPrice * 12)) * 100);

const COMPARISON: { label: string; value: (limits: PlanLimits) => string }[] = [
  { label: 'PDF, image, video, audio, text and developer tools', value: () => 'All included' },
  { label: 'Watermark on your files', value: () => 'Never' },
  { label: 'Compress Image, HEIC to JPG and HEIC to PNG', value: (l) => `${l.imagesPerBatch} photos at once` },
  { label: 'Image to Text', value: (l) => `${l.ocrImagesPerBatch} pictures at once` },
  { label: 'Audio Converter', value: (l) => `${l.audioFilesPerBatch} files at once` },
  {
    label: 'Trim, Mute and Rotate Video',
    value: (l) => `${formatClipLimit(l.videoClipSeconds)}, up to ${formatSizeLimit(l.videoFileMb)}`,
  },
];

const FAQS = [
  {
    q: 'What do I get with Pro?',
    a: `Higher limits on the tools listed in the table above: bigger photo, picture and audio batches, and longer videos. Every other tool works the same on both plans.`,
  },
  {
    q: 'Do I need an account to use the free tools?',
    a: 'No. You can merge, split, compress and convert files without signing up. NDA signing needs a free account, and Pro needs an account so the site knows you have paid.',
  },
  {
    q: 'How do I pay?',
    a: 'Our order process is conducted by our online reseller Paddle.com. Paddle.com is the Merchant of Record for all our orders. Paddle shows the payment methods available in your country, sends your receipt and handles returns. We never see your card number.',
  },
  {
    q: 'Is tax included?',
    a: 'Prices are in US dollars. Paddle may add sales tax or VAT where the law requires it, and shows the full amount before you pay.',
  },
  {
    q: 'Can I cancel?',
    a: 'Yes, at any time in Settings, under Billing. You keep Pro until the end of the period you paid for, and you are not charged again.',
  },
  {
    q: 'Can I get a refund?',
    a: `Yes. Ask within ${REFUND_DAYS} days of a payment and you get all of it back. You do not have to give a reason.`,
  },
  {
    q: 'Are my files uploaded?',
    a: 'The tools in the table above work inside your browser on both plans, so those files stay on your device.',
  },
];

type Status = 'idle' | 'starting' | 'confirming' | 'done' | 'slow';

export default function PricingPage() {
  const { user, loading, isAuthenticated, refreshUser } = useAuth();
  const [interval, setInterval] = useState<'monthly' | 'yearly'>('yearly');
  const [billing, setBilling] = useState<BillingConfig | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const activePlanId = user?.activePlanId ?? 'free';
  const hasPro = activePlanId !== 'free';
  const hasProRef = useRef(hasPro);
  hasProRef.current = hasPro;
  const mounted = useRef(true);

  /** Payment is confirmed by Paddle's message to our server, usually a few seconds after the card is accepted. */
  const waitForPro = useCallback(async () => {
    setStatus('confirming');
    for (let i = 0; i < 20 && mounted.current; i++) {
      await refreshUser();
      await new Promise((r) => setTimeout(r, 2000));
      if (hasProRef.current) return setStatus('done');
    }
    if (mounted.current) setStatus('slow');
  }, [refreshUser]);

  const onPaddleEvent = useCallback(
    (name: string) => {
      if (name === 'checkout.completed') void waitForPro();
      if (name === 'checkout.closed') setStatus((s) => (s === 'starting' ? 'idle' : s));
      if (name === 'checkout.error') setError('Paddle could not open the payment. You have not been charged.');
    },
    [waitForPro]
  );

  useEffect(() => {
    mounted.current = true;
    fetch('/api/billing/config')
      .then((r) => r.json())
      .then((config: BillingConfig) => {
        setBilling(config);
        // A payment link from Paddle lands here and opens by itself once Paddle.js runs.
        if (config.open && new URLSearchParams(window.location.search).has('_ptxn')) {
          loadPaddle(config, onPaddleEvent).catch(() => setError('The payment page did not load. Please refresh and try again.'));
        }
      })
      .catch(() => setBilling({ open: false }));
    return () => {
      mounted.current = false;
    };
  }, [onPaddleEvent]);

  const upgrade = async () => {
    if (!billing?.open) return;
    if (!isAuthenticated) {
      window.location.href = `/login?returnUrl=${encodeURIComponent('/pricing')}&reason=subscription`;
      return;
    }
    setError(null);
    setStatus('starting');
    try {
      const paddle = await loadPaddle(billing, onPaddleEvent);
      const res = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ interval }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const dark = document.documentElement.classList.contains('dark');
      paddle.Checkout.open({ transactionId: data.transactionId, settings: { displayMode: 'overlay', theme: dark ? 'dark' : 'light' } });
    } catch (err) {
      setStatus('idle');
      setError((err as Error).message || 'Checkout could not be started. You have not been charged.');
    }
  };

  const proButton = () => {
    if (hasPro) return { text: 'You have Pro', disabled: true };
    if (!billing || loading) return { text: 'Loading…', disabled: true };
    if (!billing.open) return { text: 'Not on sale yet', disabled: true };
    if (status === 'starting' || status === 'confirming') return { text: 'Opening Paddle…', disabled: true };
    return { text: 'Get Pro', disabled: false };
  };

  return (
    <div className="min-h-screen bg-slate-50/50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-12">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-5xl">The tools are free. Pro does more at once.</h1>
          <p className="text-base leading-relaxed text-slate-600">
            Use every tool without paying. Choose Pro if you work with big batches of photos or audio, or with longer videos.
          </p>

          <div className="flex justify-center pt-2">
            <div className="inline-flex rounded-xl border border-slate-300 bg-slate-200/80 p-1" role="group" aria-label="Billing period">
              {(['monthly', 'yearly'] as const).map((i) => (
                <button
                  key={i}
                  type="button"
                  aria-pressed={interval === i}
                  onClick={() => setInterval(i)}
                  className={`rounded-lg px-5 py-2 text-sm font-bold transition ${
                    interval === i ? 'bg-[#4B3FE4] text-white shadow-md' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {i === 'monthly' ? 'Monthly' : `Yearly, save ${YEARLY_SAVING}%`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {billing?.open && billing.environment === 'sandbox' && (
          <Message tone="warn">Test mode: only Paddle test cards work here, and no real money is taken.</Message>
        )}
        {status === 'confirming' && <Message tone="info">Payment received. Turning on Pro…</Message>}
        {status === 'done' && <Message tone="ok">Pro is on. Your higher limits work in all the tools below.</Message>}
        {status === 'slow' && (
          <Message tone="warn">
            Paddle has your payment, but Pro is not on yet. Refresh this page in a few minutes. If it still is not on, write to us through the{' '}
            <Link href="/contact" className="font-bold underline">
              contact page
            </Link>
            .
          </Message>
        )}
        {error && <Message tone="error">{error}</Message>}

        <div className="mx-auto grid max-w-4xl grid-cols-1 items-stretch gap-8 md:grid-cols-2">
          {PUBLIC_PLANS.map((plan) => (
            <PlanCard key={plan.id} plan={plan} interval={interval}>
              {plan.id === 'free' ? (
                <Link
                  href="/all-tools"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
                >
                  Use the free tools
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={upgrade}
                    disabled={proButton().disabled}
                    className="w-full rounded-xl bg-[#4B3FE4] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#3326C4] disabled:cursor-default disabled:bg-slate-200 disabled:text-slate-600 disabled:shadow-none"
                  >
                    {proButton().text}
                  </button>
                  <p className="mt-2 text-center text-xs text-slate-500">
                    {hasPro ? (
                      <Link href="/settings?tab=billing" className="font-semibold text-brand-600 underline">
                        Manage your plan
                      </Link>
                    ) : billing && !billing.open ? (
                      'We are setting up payments. Nobody can be charged today.'
                    ) : (
                      `Cancel any time. Full refund within ${REFUND_DAYS} days.`
                    )}
                  </p>
                </>
              )}
            </PlanCard>
          ))}
        </div>

        <section className="mx-auto max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="mb-5 text-2xl font-black text-slate-900">What changes with Pro</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-slate-600">
                <tr>
                  <th scope="col" className="py-3 pr-4">Tool</th>
                  <th scope="col" className="px-4 py-3">Free</th>
                  <th scope="col" className="py-3 pl-4 text-[#4B3FE4]">Pro</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {COMPARISON.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="py-3.5 pr-4 font-semibold">{row.label}</th>
                    <td className="px-4 py-3.5">{row.value(getPlan('free').limits)}</td>
                    <td className="py-3.5 pl-4 font-bold text-[#4B3FE4]">{row.value(PRO.limits)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-xs text-slate-500">
            These tools run on your own device, so very large batches and long videos also depend on its memory and speed. The video tools play your video
            while they save it, so a 10-minute video takes about 10 minutes.
          </p>
        </section>

        <section className="mx-auto max-w-4xl">
          <h2 className="mb-5 text-2xl font-black text-slate-900">Questions about paying</h2>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <summary className="cursor-pointer text-sm font-bold text-slate-900">{faq.q}</summary>
                <p className="mt-3 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600">{faq.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-slate-600">
            Read the <PolicyLink href="/terms">Terms of Service</PolicyLink>, <PolicyLink href="/refund-policy">Refund Policy</PolicyLink> and{' '}
            <PolicyLink href="/privacy">Privacy Policy</PolicyLink>.
          </p>
        </section>
      </div>
    </div>
  );
}

function PolicyLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="font-semibold text-brand-600 underline">
      {children}
    </Link>
  );
}

function PlanCard({ plan, interval, children }: { plan: PlanConfig; interval: 'monthly' | 'yearly'; children: React.ReactNode }) {
  const paid = plan.monthlyPrice > 0;
  const price = interval === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice;
  return (
    <div
      className={`flex flex-col justify-between rounded-3xl bg-white p-8 ${
        paid ? 'border-2 border-[#4B3FE4] shadow-xl' : 'border border-slate-200 shadow-md'
      }`}
    >
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{plan.name}</h2>
          <p className="mt-1 text-sm text-slate-600">{plan.description}</p>
        </div>
        <div>
          <p className="flex items-baseline gap-1">
            <span className="text-4xl font-black text-slate-900 sm:text-5xl">${paid ? price.toFixed(2) : '0'}</span>
            {paid && <span className="text-sm text-slate-500">a {interval === 'yearly' ? 'year' : 'month'}</span>}
          </p>
          {paid && (
            <p className="mt-1 text-sm text-slate-500">
              {interval === 'yearly' ? `About $${(price / 12).toFixed(2)} a month, paid once a year` : 'Paid every month'}
            </p>
          )}
        </div>
        <ul className="space-y-2.5 border-t border-slate-100 pt-6 text-sm text-slate-700">
          {plan.features.map((f) => (
            <li key={f} className="flex items-start gap-2.5">
              <Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-teal-600" aria-hidden="true" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

const TONES = {
  ok: { box: 'border-teal-200 bg-teal-50 text-teal-800', Icon: CheckCircle2, spin: false },
  info: { box: 'border-slate-200 bg-white text-slate-700', Icon: Loader2, spin: true },
  warn: { box: 'border-amber-200 bg-amber-50 text-amber-800', Icon: AlertCircle, spin: false },
  error: { box: 'border-red-200 bg-red-50 text-red-700', Icon: AlertCircle, spin: false },
};

function Message({ tone, children }: { tone: keyof typeof TONES; children: React.ReactNode }) {
  const { box, Icon, spin } = TONES[tone];
  return (
    <div role="status" className={`mx-auto flex max-w-4xl items-start gap-2 rounded-2xl border p-4 text-sm font-medium ${box}`}>
      <Icon className={`mt-0.5 h-4 w-4 flex-shrink-0 ${spin ? 'animate-spin' : ''}`} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
