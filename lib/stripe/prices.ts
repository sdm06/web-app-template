import 'server-only';
import type { BillingInterval, PlanKey } from '@/lib/plans';

type PaidPlanKey = Exclude<PlanKey, 'free'>;

const PRICE_ENV_KEYS = {
  pro: {
    monthly: 'STRIPE_PRICE_PRO_MONTHLY',
    yearly: 'STRIPE_PRICE_PRO_YEARLY',
  },
  enterprise: {
    monthly: 'STRIPE_PRICE_ENTERPRISE_MONTHLY',
    yearly: 'STRIPE_PRICE_ENTERPRISE_YEARLY',
  },
} as const satisfies Record<PaidPlanKey, Record<BillingInterval, string>>;

export function getStripePriceId(plan: PaidPlanKey, interval: BillingInterval): string | null {
  const envKey = PRICE_ENV_KEYS[plan][interval];
  const value = process.env[envKey];
  return value && value.length > 0 ? value : null;
}

export function getPlanForPriceId(priceId: string | null): PlanKey {
  if (!priceId) return 'free';

  for (const plan of Object.keys(PRICE_ENV_KEYS) as PaidPlanKey[]) {
    for (const interval of ['monthly', 'yearly'] as const) {
      if (getStripePriceId(plan, interval) === priceId) {
        return plan;
      }
    }
  }

  return 'free';
}
