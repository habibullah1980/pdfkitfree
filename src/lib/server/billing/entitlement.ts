import type { PlanTier } from '@/lib/plans';
import type { UserSubscription } from '../auth-store';

/**
 * The plan a stored subscription gives right now. The stored record says what was bought;
 * this says what it is worth today, so nothing keeps paid limits after it ends.
 */
export function resolveActivePlan(
  sub: UserSubscription | null | undefined,
  opts: { paddleEnvironment: 'sandbox' | 'live' | null; now?: number }
): PlanTier {
  if (!sub || !sub.planId || sub.planId === 'free') return 'free';
  const ended = new Date(sub.renewalDate).getTime() <= (opts.now ?? Date.now());

  if (sub.paymentProvider === 'paddle') {
    // A test-card purchase never unlocks anything where real payments are taken.
    if (sub.environment !== 'live' && opts.paddleEnvironment !== 'sandbox') return 'free';
    // Paddle reports `canceled` or `paused` when access really ends; until then a cancelled
    // plan stays `active`. `past_due` keeps access while Paddle retries the card.
    return ['active', 'trialing', 'past_due'].includes(sub.status) ? sub.planId : 'free';
  }

  if (sub.status === 'expired' || sub.status === 'paused') return 'free';
  const hasEndDate = sub.cancelAtPeriodEnd || sub.status === 'canceled' || sub.subscriptionId?.startsWith('promo_');
  return hasEndDate && ended ? 'free' : sub.planId;
}
