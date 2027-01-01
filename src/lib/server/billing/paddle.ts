import crypto from 'crypto';
import { getPlan, type PlanTier } from '@/lib/plans';

/**
 * Paddle Billing over its REST API. Nothing here runs unless every PADDLE_* variable is set.
 * Docs: https://developer.paddle.com/api-reference
 */
export type PaddleEnvironment = 'sandbox' | 'live';
export type BillingInterval = 'monthly' | 'yearly';

export interface PaddleConfig {
  environment: PaddleEnvironment;
  apiKey: string;
  clientToken: string;
  webhookSecret: string;
  prices: Record<BillingInterval, string>;
}

const REQUIRED = [
  'PADDLE_ENV',
  'PADDLE_API_KEY',
  'PADDLE_CLIENT_TOKEN',
  'PADDLE_WEBHOOK_SECRET',
  'PADDLE_PRICE_PRO_MONTHLY',
  'PADDLE_PRICE_PRO_YEARLY',
] as const;

/** Reads the configuration, or explains (for the server log and the admin page) why payments are off. */
export function readPaddleConfig(
  env: Record<string, string | undefined> = process.env
): { config: PaddleConfig; problem: null } | { config: null; problem: string } {
  const value = (k: (typeof REQUIRED)[number]) => env[k]?.trim() ?? '';
  const missing = REQUIRED.filter((k) => !value(k));
  if (missing.length) return { config: null, problem: `Not set: ${missing.join(', ')}` };

  const environment = value('PADDLE_ENV');
  if (environment !== 'sandbox' && environment !== 'live') {
    return { config: null, problem: 'PADDLE_ENV must be "sandbox" or "live"' };
  }
  // Test cards must never unlock Pro on the public website.
  if (environment === 'sandbox' && env.VERCEL_ENV === 'production') {
    return { config: null, problem: 'PADDLE_ENV=sandbox is not allowed on the production website' };
  }
  const sandbox = environment === 'sandbox';
  if (!value('PADDLE_API_KEY').startsWith(sandbox ? 'pdl_sdbx_apikey_' : 'pdl_live_apikey_')) {
    return { config: null, problem: `PADDLE_API_KEY is not a ${environment} key` };
  }
  if (!value('PADDLE_CLIENT_TOKEN').startsWith(sandbox ? 'test_' : 'live_')) {
    return { config: null, problem: `PADDLE_CLIENT_TOKEN is not a ${environment} token` };
  }
  return {
    config: {
      environment,
      apiKey: value('PADDLE_API_KEY'),
      clientToken: value('PADDLE_CLIENT_TOKEN'),
      webhookSecret: value('PADDLE_WEBHOOK_SECRET'),
      prices: { monthly: value('PADDLE_PRICE_PRO_MONTHLY'), yearly: value('PADDLE_PRICE_PRO_YEARLY') },
    },
    problem: null,
  };
}

export class PaddleApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    detail: string
  ) {
    super(`Paddle ${status} ${code}: ${detail}`);
    this.name = 'PaddleApiError';
  }
}

async function paddleRequest<T>(config: PaddleConfig, method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
  const base = config.environment === 'live' ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com';
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Paddle-Version': '1',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await res.json().catch(() => ({}))) as { data?: T; error?: { code?: string; detail?: string } };
  if (!res.ok || !json.data) {
    throw new PaddleApiError(res.status, json.error?.code ?? 'unknown', json.error?.detail ?? 'No details given');
  }
  return json.data;
}

interface PaddlePrice {
  id: string;
  unit_price?: { amount: string; currency_code: string };
  billing_cycle?: { interval: string; frequency: number } | null;
}

interface PaddleTransaction {
  id: string;
  items?: { price?: PaddlePrice }[];
}

export interface PaddleSubscription {
  id: string;
  status: string;
  customer_id: string;
  started_at?: string | null;
  next_billed_at?: string | null;
  canceled_at?: string | null;
  updated_at?: string;
  current_billing_period?: { starts_at: string; ends_at: string } | null;
  scheduled_change?: { action: string; effective_at: string } | null;
  items?: { price?: { id: string } }[];
  custom_data?: Record<string, unknown> | null;
}

/** Explains how a Paddle price differs from the price shown on the site, or returns null when they match. */
export function findPriceMismatch(price: PaddlePrice | undefined, interval: BillingInterval): string | null {
  const plan = getPlan('pro');
  const expected = Math.round((interval === 'yearly' ? plan.yearlyPrice : plan.monthlyPrice) * 100);
  const cycle = interval === 'yearly' ? 'year' : 'month';
  if (price?.unit_price?.currency_code !== 'USD' || price.unit_price.amount !== String(expected)) {
    return `expected ${expected} USD cents, Paddle has ${price?.unit_price?.amount} ${price?.unit_price?.currency_code}`;
  }
  if (price.billing_cycle?.interval !== cycle || price.billing_cycle.frequency !== 1) {
    return `expected billing every 1 ${cycle}, Paddle has ${price.billing_cycle?.frequency} ${price.billing_cycle?.interval}`;
  }
  return null;
}

/**
 * Creates the transaction on the server, so the buyer's browser can change neither the price
 * nor the account it is for. Paddle copies custom_data on to the subscription.
 */
export async function createProTransaction(config: PaddleConfig, userId: string, interval: BillingInterval): Promise<string> {
  const tx = await paddleRequest<PaddleTransaction>(config, 'POST', '/transactions', {
    items: [{ price_id: config.prices[interval], quantity: 1 }],
    custom_data: { userId },
  });
  const mismatch = findPriceMismatch(tx.items?.[0]?.price, interval);
  if (mismatch) throw new Error(`Paddle price for Pro ${interval} does not match the pricing page: ${mismatch}`);
  return tx.id;
}

/** Cancels at Paddle. Already cancelled counts as success. */
export async function cancelPaddleSubscription(
  config: PaddleConfig,
  subscriptionId: string,
  when: 'next_billing_period' | 'immediately'
): Promise<PaddleSubscription> {
  const path = `/subscriptions/${encodeURIComponent(subscriptionId)}`;
  try {
    return await paddleRequest<PaddleSubscription>(config, 'POST', `${path}/cancel`, { effective_from: when });
  } catch (err) {
    if (err instanceof PaddleApiError && err.status < 500) {
      const current = await paddleRequest<PaddleSubscription>(config, 'GET', path);
      if (current.status === 'canceled') return current;
      if (when === 'next_billing_period' && current.scheduled_change?.action === 'cancel') return current;
    }
    throw err;
  }
}

export async function createPortalUrl(config: PaddleConfig, customerId: string, subscriptionId: string): Promise<string> {
  const session = await paddleRequest<{ urls: { general: { overview: string } } }>(
    config,
    'POST',
    `/customers/${encodeURIComponent(customerId)}/portal-sessions`,
    { subscription_ids: [subscriptionId] }
  );
  return session.urls.general.overview;
}

const MAX_SIGNATURE_AGE_SEC = 300;

/** Checks the `Paddle-Signature` header (`ts=...;h1=...`) against the untouched request body. */
export function verifyPaddleSignature(rawBody: string, header: string | null, secret: string, nowMs = Date.now()): boolean {
  if (!header || !secret) return false;
  const parts = header.split(';').map((p) => p.trim().split('='));
  const ts = parts.find(([k]) => k === 'ts')?.[1];
  const signatures = parts.filter(([k]) => k === 'h1').map(([, v]) => v ?? '');
  if (!ts || !/^\d+$/.test(ts) || signatures.length === 0) return false;
  if (Math.abs(nowMs / 1000 - Number(ts)) > MAX_SIGNATURE_AGE_SEC) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${ts}:${rawBody}`).digest();
  // More than one h1 is sent while a secret is being rotated.
  return signatures.some((s) => {
    const given = Buffer.from(s, 'hex');
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  });
}

/** Which plan and interval one of our configured Paddle prices stands for. */
export function planForPrice(config: PaddleConfig, priceId: string | undefined): { planId: PlanTier; interval: BillingInterval } | null {
  if (priceId && priceId === config.prices.monthly) return { planId: 'pro', interval: 'monthly' };
  if (priceId && priceId === config.prices.yearly) return { planId: 'pro', interval: 'yearly' };
  return null;
}
