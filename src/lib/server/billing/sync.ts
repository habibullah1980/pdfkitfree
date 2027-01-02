import {
  applyPaddleSubscription,
  recordPaddlePayment,
  setPaddlePaymentStatus,
  type SubscriptionStatus,
  type UserSubscription,
} from '../auth-store';
import { cancelPaddleSubscription, planForPrice, readPaddleConfig, type PaddleConfig, type PaddleSubscription } from './paddle';

const STATUSES: SubscriptionStatus[] = ['active', 'trialing', 'past_due', 'paused', 'canceled'];

interface Totals {
  subtotal?: string;
  discount?: string;
  tax?: string;
  total?: string;
  fee?: string | null;
  earnings?: string | null;
  currency_code?: string;
}

interface CompletedTransaction {
  id: string;
  subscription_id?: string | null;
  custom_data?: Record<string, unknown> | null;
  currency_code?: string;
  items?: { price?: { id: string } }[];
  details?: { totals?: Totals; payout_totals?: Totals | null };
}

interface Adjustment {
  action: string;
  type?: string | null;
  status: string;
  transaction_id: string;
  currency_code?: string;
  totals?: Totals;
}

export interface PaddleEvent {
  event_type: string;
  occurred_at: string;
  data: unknown;
}

/** Paddle sends amounts as strings in the smallest unit: "499" is 4.99 USD, and "499" is 499 JPY. */
export function fromMinorUnits(amount: string | null | undefined, currency: string): number {
  const digits = new Intl.NumberFormat('en', { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2;
  return Number(amount ?? 0) / 10 ** digits;
}

const userIdFrom = (data: Record<string, unknown> | null | undefined) =>
  typeof data?.userId === 'string' ? data.userId : undefined;

/** Stores the state of a Paddle subscription on the account it belongs to. */
export async function syncSubscription(config: PaddleConfig, sub: PaddleSubscription, occurredAt: string) {
  const plan = sub.items?.map((i) => planForPrice(config, i.price?.id)).find(Boolean);
  if (!plan) return 'not_our_product' as const;
  const status = STATUSES.find((s) => s === sub.status);
  if (!status) throw new Error(`Unknown Paddle subscription status: ${sub.status}`);

  return applyPaddleSubscription({
    userId: userIdFrom(sub.custom_data),
    subscriptionId: sub.id,
    customerId: sub.customer_id,
    planId: plan.planId,
    billingInterval: plan.interval,
    status,
    startDate: sub.started_at ?? occurredAt,
    renewalDate: sub.current_billing_period?.ends_at ?? sub.next_billed_at ?? sub.canceled_at ?? occurredAt,
    cancelAtPeriodEnd: sub.scheduled_change?.action === 'cancel',
    canceledAt: sub.canceled_at ?? null,
    environment: config.environment,
    occurredAt,
  });
}

/** Handles one verified webhook event. Safe to call again with the same event. */
export async function handlePaddleEvent(config: PaddleConfig, event: PaddleEvent): Promise<string> {
  if (event.event_type.startsWith('subscription.')) {
    return syncSubscription(config, event.data as PaddleSubscription, event.occurred_at);
  }

  if (event.event_type === 'transaction.completed') {
    const tx = event.data as CompletedTransaction;
    const plan = tx.items?.map((i) => planForPrice(config, i.price?.id)).find(Boolean);
    if (!plan) return 'not_our_product';
    const charged = tx.details?.totals ?? {};
    const chargedCurrency = charged.currency_code ?? tx.currency_code ?? 'USD';
    const payout = tx.details?.payout_totals ?? charged;
    const currency = payout.currency_code ?? chargedCurrency;
    const fee = fromMinorUnits(payout.fee, currency);
    const amount = fromMinorUnits(payout.total, currency) - fromMinorUnits(payout.tax, currency);
    return recordPaddlePayment({
      userId: userIdFrom(tx.custom_data),
      transactionId: tx.id,
      subscriptionId: tx.subscription_id ?? undefined,
      planId: plan.planId,
      billingInterval: plan.interval,
      amount: Math.round(amount * 100) / 100,
      fee,
      net: payout.earnings != null ? fromMinorUnits(payout.earnings, currency) : Math.round((amount - fee) * 100) / 100,
      currency,
      chargedAmount: fromMinorUnits(charged.total, chargedCurrency),
      chargedCurrency,
      environment: config.environment,
    });
  }

  if (event.event_type === 'adjustment.created' || event.event_type === 'adjustment.updated') {
    const adj = event.data as Adjustment;
    if (adj.status !== 'approved') return 'ignored';
    // Refunding every line item from the Paddle dashboard is still sent as `partial`, so the amount decides.
    const currency = adj.totals?.currency_code ?? adj.currency_code ?? 'USD';
    const returned = adj.type === 'full' ? undefined : { amount: fromMinorUnits(adj.totals?.total, currency), currency };
    if (adj.action === 'refund') return setPaddlePaymentStatus(adj.transaction_id, 'refunded', returned);
    if (adj.action === 'chargeback') return setPaddlePaymentStatus(adj.transaction_id, 'chargeback', returned);
    if (adj.action === 'chargeback_reverse') return setPaddlePaymentStatus(adj.transaction_id, 'paid');
  }

  return 'ignored';
}

/**
 * Stops future charges before an account is deleted. Throws when that cannot be confirmed,
 * so that nobody loses their account and keeps being billed.
 */
export async function stopBillingBeforeDeletion(sub: UserSubscription | undefined): Promise<void> {
  if (sub?.paymentProvider !== 'paddle' || !sub.subscriptionId || sub.status === 'canceled') return;
  const { config } = readPaddleConfig();
  if (!config || config.environment !== sub.environment) {
    if (sub.environment === 'sandbox') return; // A test subscription charges nobody.
    throw new Error('The paid subscription could not be cancelled, so the account was not deleted. Please contact support@pdfkitfree.online.');
  }
  try {
    await cancelPaddleSubscription(config, sub.subscriptionId, 'immediately');
  } catch (err) {
    console.error('[billing] Could not cancel before deletion:', err);
    throw new Error('The paid subscription could not be cancelled, so the account was not deleted. Please try again.');
  }
}
