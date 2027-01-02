import assert from 'node:assert/strict';
import crypto from 'crypto';
import { createTestPostgres } from './helpers/pglite-backend';
import { setStateBackendForTests } from '../src/lib/server/app-state-store';
import { createUser, findUserById, getActivePlanId, getBillingTransactions, getPlatformStatsAdmin, type UserSubscription } from '../src/lib/server/auth-store';
import { resolveActivePlan } from '../src/lib/server/billing/entitlement';
import {
  cancelPaddleSubscription,
  createProTransaction,
  findPriceMismatch,
  readPaddleConfig,
  verifyPaddleSignature,
  type PaddleConfig,
} from '../src/lib/server/billing/paddle';
import { fromMinorUnits, handlePaddleEvent, stopBillingBeforeDeletion } from '../src/lib/server/billing/sync';
import { POST as webhook } from '../src/app/api/billing/webhook/route';
import { GET as publicConfig } from '../src/app/api/billing/config/route';
import { PUBLIC_PLANS, getPlan } from '../src/lib/plans';

const SECRET = 'pdl_ntfset_test_secret';
const ENV = {
  PADDLE_ENV: 'sandbox',
  PADDLE_API_KEY: 'pdl_sdbx_apikey_test',
  PADDLE_CLIENT_TOKEN: 'test_token',
  PADDLE_WEBHOOK_SECRET: SECRET,
  PADDLE_PRICE_PRO_MONTHLY: 'pri_month',
  PADDLE_PRICE_PRO_YEARLY: 'pri_year',
};
const LIVE = { ...ENV, PADDLE_ENV: 'live', PADDLE_API_KEY: 'pdl_live_apikey_test', PADDLE_CLIENT_TOKEN: 'live_token' };
const configOf = (env: Record<string, string>) => {
  const { config, problem } = readPaddleConfig(env);
  assert.ok(config, problem ?? '');
  return config;
};
const clearEnv = () => Object.keys(ENV).forEach((k) => delete process.env[k]);

const DAY = 86_400_000;
const T0 = Date.now();
const at = (ms: number) => new Date(T0 + ms).toISOString();

const subscription = (userId: string, id: string, status: string, extra: object = {}) => ({
  id,
  status,
  customer_id: 'ctm_1',
  started_at: at(0),
  current_billing_period: { starts_at: at(0), ends_at: at(30 * DAY) },
  items: [{ price: { id: 'pri_month' } }],
  custom_data: { userId },
  ...extra,
});
const payment = (userId: string, id: string, extra: object = {}) => ({
  id,
  subscription_id: 'sub_1',
  custom_data: { userId },
  currency_code: 'USD',
  items: [{ price: { id: 'pri_month' } }],
  details: {
    totals: { total: '599', tax: '100', currency_code: 'USD' },
    payout_totals: { total: '599', tax: '100', fee: '75', earnings: '424', currency_code: 'USD' },
  },
  ...extra,
});

function testConfig() {
  assert.match(readPaddleConfig({}).problem ?? '', /PADDLE_API_KEY/);
  assert.match(readPaddleConfig({ ...ENV, VERCEL_ENV: 'production' }).problem ?? '', /not allowed on the production/);
  assert.ok(readPaddleConfig({ ...ENV, VERCEL_ENV: 'preview' }).config);
  assert.ok(readPaddleConfig({ ...LIVE, VERCEL_ENV: 'production' }).config);
  assert.match(readPaddleConfig({ ...LIVE, PADDLE_API_KEY: ENV.PADDLE_API_KEY }).problem ?? '', /API_KEY is not a live key/);
  assert.match(readPaddleConfig({ ...LIVE, PADDLE_CLIENT_TOKEN: 'test_x' }).problem ?? '', /CLIENT_TOKEN is not a live/);
  assert.match(readPaddleConfig({ ...ENV, PADDLE_ENV: 'test' }).problem ?? '', /must be/);
  console.log('✓ Payments stay off unless complete; test mode is refused on the production site.');
}

const sign = (body: string, tsSec: number, secret = SECRET) =>
  crypto.createHmac('sha256', secret).update(`${tsSec}:${body}`).digest('hex');

function testSignature() {
  const body = '{"a":1}';
  const ts = Math.floor(T0 / 1000);
  const good = sign(body, ts);
  assert.ok(verifyPaddleSignature(body, `ts=${ts};h1=${good}`, SECRET, T0));
  assert.ok(verifyPaddleSignature(body, `ts=${ts};h1=${sign(body, ts, 'old')};h1=${good}`, SECRET, T0), 'rotated secret');
  assert.ok(!verifyPaddleSignature('{"a":2}', `ts=${ts};h1=${good}`, SECRET, T0), 'changed body');
  assert.ok(!verifyPaddleSignature(body, `ts=${ts + 1};h1=${good}`, SECRET, T0), 'changed time');
  assert.ok(!verifyPaddleSignature(body, `ts=${ts};h1=${good}`, SECRET, T0 + 600_000), 'replayed later');
  for (const bad of [null, '', 'h1=aa', `ts=${ts}`, `ts=${ts};h1=zz`]) assert.ok(!verifyPaddleSignature(body, bad, SECRET, T0));
  assert.ok(!verifyPaddleSignature(body, `ts=${ts};h1=${sign(body, ts, '')}`, '', T0), 'empty secret');
  console.log('✓ Only untouched, recent, correctly signed messages are accepted.');
}

function testPrices() {
  const price = (amount: string, interval = 'month', currency_code = 'USD', frequency = 1) => ({
    id: 'p',
    unit_price: { amount, currency_code },
    billing_cycle: { interval, frequency },
  });
  assert.equal(findPriceMismatch(price('499'), 'monthly'), null);
  assert.equal(findPriceMismatch(price('3999', 'year'), 'yearly'), null);
  for (const bad of [price('999'), price('499', 'year'), price('499', 'month', 'EUR'), price('499', 'month', 'USD', 3), undefined]) {
    assert.ok(findPriceMismatch(bad, 'monthly'));
  }
  assert.equal(fromMinorUnits('499', 'USD'), 4.99);
  assert.equal(fromMinorUnits('499', 'JPY'), 499);

  assert.deepEqual(PUBLIC_PLANS.map((p) => p.id), ['free', 'pro']);
  const [free, pro] = [getPlan('free').limits, getPlan('pro').limits];
  for (const k of Object.keys(free) as (keyof typeof free)[]) assert.ok(pro[k] > free[k], `Pro raises ${k}`);
  console.log('✓ Paddle prices must equal the advertised ones, and Pro is better than Free in every limit.');
}

function testEntitlement() {
  const sub = (o: Partial<UserSubscription>) =>
    ({ planId: 'pro', status: 'active', renewalDate: at(DAY), paymentProvider: 'paddle', environment: 'live', subscriptionId: 's', ...o }) as UserSubscription;
  const live = { paddleEnvironment: 'live' as const, now: T0 };
  assert.equal(resolveActivePlan(sub({}), live), 'pro');
  assert.equal(resolveActivePlan(sub({ status: 'past_due' }), live), 'pro');
  assert.equal(resolveActivePlan(sub({ cancelAtPeriodEnd: true }), live), 'pro', 'keeps the paid period');
  for (const status of ['canceled', 'paused'] as const) assert.equal(resolveActivePlan(sub({ status }), live), 'free');
  assert.equal(resolveActivePlan(sub({ environment: 'sandbox' }), live), 'free');
  assert.equal(resolveActivePlan(sub({ environment: 'sandbox' }), { paddleEnvironment: null, now: T0 }), 'free');
  assert.equal(resolveActivePlan(sub({ environment: 'sandbox' }), { paddleEnvironment: 'sandbox', now: T0 }), 'pro');
  const grant = { paymentProvider: 'mock' as const, environment: undefined, subscriptionId: 'promo_1' };
  assert.equal(resolveActivePlan(sub(grant), live), 'pro');
  assert.equal(resolveActivePlan(sub({ ...grant, renewalDate: at(-DAY) }), live), 'free', 'a grant ends on its date');
  assert.equal(resolveActivePlan(undefined, live), 'free');
  console.log('✓ Access ends when it should, and test purchases never unlock the live site.');
}

async function testEvents(config: PaddleConfig) {
  const user = await createUser('Buyer', 'buyer@example.test', 'some-password-123');
  const other = await createUser('Other', 'other@example.test', 'some-password-123');
  const plan = async (id = user.id) => getActivePlanId((await findUserById(id))!);
  const send = (event_type: string, data: unknown, ms = 0) => handlePaddleEvent(config, { event_type, occurred_at: at(ms), data });

  assert.equal(await plan(), 'free');
  assert.equal(await send('subscription.created', subscription(user.id, 'sub_1', 'active'), 1000), 'applied');
  assert.equal(await plan(), 'pro');
  assert.equal(await plan(other.id), 'free');

  assert.equal(await send('transaction.completed', payment(user.id, 'txn_1')), 'applied');
  assert.equal(await send('transaction.completed', payment(user.id, 'txn_1')), 'duplicate');
  const recorded = (await getBillingTransactions()).filter((t) => t.transactionRef === 'txn_1');
  assert.equal(recorded.length, 1);
  assert.deepEqual(
    [recorded[0].amount, recorded[0].fee, recorded[0].net, recorded[0].chargedAmount],
    [4.99, 0.75, 4.24, 5.99],
    'revenue excludes tax; the buyer sees the full charge'
  );

  // A renewal has only the subscription to go by.
  assert.equal(await send('transaction.completed', payment(user.id, 'txn_2', { custom_data: null })), 'applied');

  // Cancelling keeps access until Paddle says it ended.
  const canceling = subscription(user.id, 'sub_1', 'active', { scheduled_change: { action: 'cancel', effective_at: at(30 * DAY) } });
  assert.equal(await send('subscription.updated', canceling, 5000), 'applied');
  assert.equal(await plan(), 'pro');
  assert.equal((await findUserById(user.id))!.subscription.cancelAtPeriodEnd, true);
  assert.equal(await send('subscription.updated', subscription(user.id, 'sub_1', 'active'), 2000), 'stale');
  assert.equal(await send('subscription.canceled', subscription(user.id, 'sub_1', 'canceled', { current_billing_period: null }), 9000), 'applied');
  assert.equal(await plan(), 'free');
  assert.equal(await send('subscription.updated', subscription(user.id, 'sub_1', 'active'), 8000), 'stale', 'late event cannot revive it');
  assert.equal(await plan(), 'free');

  // Buying again, then a late message about the old subscription.
  assert.equal(await send('subscription.created', subscription(user.id, 'sub_2', 'active'), 10_000), 'applied');
  assert.equal(await send('subscription.canceled', subscription(user.id, 'sub_1', 'canceled'), 11_000), 'ignored');
  assert.equal(await plan(), 'pro');

  const foreign = { items: [{ price: { id: 'pri_other' } }] };
  assert.equal(await send('subscription.created', subscription(other.id, 'sub_x', 'active', foreign)), 'not_our_product');
  assert.equal(await send('transaction.completed', payment(other.id, 'txn_x', foreign)), 'not_our_product');
  assert.equal(await send('subscription.created', subscription('nobody', 'sub_y', 'active')), 'unknown_user');
  assert.equal(await plan(other.id), 'free');

  const status = async () => (await getBillingTransactions()).find((t) => t.transactionRef === 'txn_1')?.status;
  const adj = (action: string, type = 'full', s = 'approved', total = '100') =>
    send('adjustment.updated', { action, type, status: s, transaction_id: 'txn_1', totals: { total, currency_code: 'USD' } });
  assert.equal(await adj('refund', 'full', 'pending_approval'), 'ignored');
  assert.equal(await adj('refund', 'partial'), 'ignored');
  assert.equal(await status(), 'paid');
  await adj('chargeback');
  assert.equal(await status(), 'chargeback');
  await adj('chargeback_reverse');
  assert.equal(await status(), 'paid');
  await adj('refund');
  assert.equal(await status(), 'refunded');
  await adj('chargeback_reverse');
  // The dashboard sends a refund of every line item as `partial`.
  assert.equal(await adj('refund', 'partial', 'approved', '598'), 'ignored');
  assert.equal(await adj('refund', 'partial', 'approved', '599'), 'applied');
  assert.equal(await status(), 'refunded');

  const revenue = (await getPlatformStatsAdmin()).revenueMetrics;
  assert.equal(revenue.payingSubscribers, 0, 'test purchases are not revenue');
  console.log('✓ Events apply once, in order, to the right account; refunds and disputes are recorded.');
}

async function testRoutes() {
  clearEnv();
  const post = (body: string, header: string) =>
    webhook(new Request('http://localhost/api/billing/webhook', { method: 'POST', body, headers: { 'paddle-signature': header } }) as never);
  assert.equal((await post('{}', 'x')).status, 503);
  assert.deepEqual(await (await publicConfig()).json(), { open: false });

  Object.assign(process.env, ENV);
  assert.deepEqual(await (await publicConfig()).json(), { open: true, environment: 'sandbox', clientToken: 'test_token' }, 'no secrets');
  const user = await createUser('Hook', 'hook@example.test', 'some-password-123');
  const body = JSON.stringify({ event_type: 'subscription.created', occurred_at: at(0), data: subscription(user.id, 'sub_h', 'active') });
  const ts = Math.floor(Date.now() / 1000);
  assert.equal((await post(body, `ts=${ts};h1=${sign(body, ts, 'wrong')}`)).status, 401);
  assert.equal(getActivePlanId((await findUserById(user.id))!), 'free');
  assert.equal((await post(body, `ts=${ts};h1=${sign(body, ts)}`)).status, 200);
  assert.equal(getActivePlanId((await findUserById(user.id))!), 'pro');
  console.log('✓ The webhook refuses forged messages and the public config holds no secret.');
}

async function testApiCalls(config: PaddleConfig) {
  const calls: { url: string; method?: string; body?: string }[] = [];
  let replies: { status: number; json: unknown }[] = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    calls.push({ url, method: init?.method, body: init?.body as string });
    const r = replies.shift()!;
    return new Response(JSON.stringify(r.json), { status: r.status });
  }) as typeof fetch;
  try {
    const tx = (amount: string) => ({
      status: 201,
      json: { data: { id: 'txn_9', items: [{ price: { id: 'pri_month', unit_price: { amount, currency_code: 'USD' }, billing_cycle: { interval: 'month', frequency: 1 } } }] } },
    });
    replies = [tx('499')];
    assert.equal(await createProTransaction(config, 'u1', 'monthly'), 'txn_9');
    assert.equal(calls[0].url, 'https://sandbox-api.paddle.com/transactions');
    assert.deepEqual(JSON.parse(calls[0].body!), { items: [{ price_id: 'pri_month', quantity: 1 }], custom_data: { userId: 'u1' } });
    replies = [tx('999')];
    await assert.rejects(createProTransaction(config, 'u1', 'monthly'), /does not match the pricing page/);

    replies = [{ status: 400, json: { error: { code: 'x' } } }, { status: 200, json: { data: { id: 's', status: 'canceled' } } }];
    assert.equal((await cancelPaddleSubscription(config, 's', 'immediately')).status, 'canceled');
    replies = [{ status: 400, json: { error: { code: 'x' } } }, { status: 200, json: { data: { id: 's', status: 'active' } } }];
    await assert.rejects(cancelPaddleSubscription(config, 's', 'immediately'));

    const sub = (o: object) => ({ paymentProvider: 'paddle', subscriptionId: 's', status: 'active', environment: 'sandbox', ...o }) as UserSubscription;
    calls.length = 0;
    replies = [{ status: 200, json: { data: { id: 's', status: 'canceled' } } }];
    await stopBillingBeforeDeletion(sub({}));
    assert.match(calls[0].url, /subscriptions\/s\/cancel$/);
    assert.match(calls[0].body!, /immediately/);
    replies = [{ status: 500, json: {} }];
    await assert.rejects(stopBillingBeforeDeletion(sub({})), /account was not deleted/);
    await assert.rejects(stopBillingBeforeDeletion(sub({ environment: 'live' })), /account was not deleted/);
    calls.length = 0;
    await stopBillingBeforeDeletion(sub({ status: 'canceled' }));
    await stopBillingBeforeDeletion(undefined);
    assert.equal(calls.length, 0);
  } finally {
    globalThis.fetch = realFetch;
  }
  console.log('✓ Checkout is priced on the server, and deleting an account stops the billing first.');
}

async function run() {
  console.log('--- PADDLE BILLING TESTS ---');
  clearEnv();
  testConfig();
  testSignature();
  testPrices();
  testEntitlement();
  const { backend } = await createTestPostgres();
  setStateBackendForTests(backend);
  Object.assign(process.env, ENV);
  const config = configOf(ENV);
  await testEvents(config);
  await testApiCalls(config);
  await testRoutes();
  console.log('ALL PADDLE BILLING TESTS PASSED ✅');
}

run().catch((err) => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
