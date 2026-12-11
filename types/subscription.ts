import type { PlanKey } from '@/lib/plans';

export type SubscriptionStatus =
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'trialing'
  | 'unpaid'
  | 'paused';

export interface SubscriptionSummary {
  plan: PlanKey;
  status: SubscriptionStatus | 'inactive';
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

export const EMPTY_SUBSCRIPTION: SubscriptionSummary = {
  plan: 'free',
  status: 'inactive',
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
};
