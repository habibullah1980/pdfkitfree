'use client';

import { useAuth } from '@/contexts/AuthContext';
import { getPlan, type PlanLimits, type PlanTier } from '@/lib/plans';

/** The limits that apply to the person using the page. Signed-out visitors get the Free limits. */
export function usePlanLimits(): { limits: PlanLimits; planId: PlanTier; isFree: boolean } {
  const { user } = useAuth();
  const planId = user?.activePlanId ?? 'free';
  return { limits: getPlan(planId).limits, planId, isFree: planId === 'free' };
}
