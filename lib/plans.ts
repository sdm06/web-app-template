/**
 * Plan definitions shared by server and client code.
 *
 * This module must stay free of Stripe imports and secrets. Checkout price IDs
 * are resolved on the server from environment variables in
 * `lib/stripe/prices.ts`.
 */

export type PlanKey = 'free' | 'pro' | 'enterprise';
export type BillingInterval = 'monthly' | 'yearly';
export type BillingPeriod = 'month' | 'year';

export interface PlanPricing {
  /** Price in cents, or null when the plan is not purchasable. */
  monthly: number | null;
  /** Price in cents for a full year, or null when not purchasable. */
  yearly: number | null;
  currency: 'USD';
}

export interface PlanLimits {
  projects: number;
  teamMembers: number;
}

export interface PlanDefinition {
  id: PlanKey;
  name: string;
  description: string;
  features: readonly string[];
  limits: PlanLimits;
  pricing: PlanPricing;
  popular: boolean;
}

export const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    description: 'Perfect for getting started',
    features: [
      'Up to 5 projects',
      'Basic analytics',
      'Community support',
      '1 team member',
      'API access (100 requests/day)',
    ],
    limits: { projects: 5, teamMembers: 1 },
    pricing: { monthly: 0, yearly: 0, currency: 'USD' },
    popular: false,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    description: 'For growing teams',
    features: [
      'Unlimited projects',
      'Advanced analytics',
      'Priority email support',
      '10 team members',
      'API access (10,000 requests/day)',
      'Custom domains',
      'SSO authentication',
      'Audit logs',
    ],
    limits: { projects: -1, teamMembers: 10 },
    pricing: { monthly: 2900, yearly: 27900, currency: 'USD' },
    popular: true,
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For large organizations',
    features: [
      'Everything in Pro',
      'Unlimited team members',
      '24/7 dedicated support',
      'Custom SLA',
      'On-premise deployment',
      'SSO/SAML',
      'Advanced audit logs',
      'Custom integrations',
      'Dedicated account manager',
    ],
    limits: { projects: -1, teamMembers: -1 },
    pricing: { monthly: 9900, yearly: 94900, currency: 'USD' },
    popular: false,
  },
} as const satisfies Record<PlanKey, PlanDefinition>;

export const PLAN_KEYS = Object.keys(PLANS) as PlanKey[];

export const PAID_PLAN_KEYS: readonly Exclude<PlanKey, 'free'>[] = ['pro', 'enterprise'];

/** Plans that are actually purchasable through Stripe Checkout. */
export const PURCHASABLE_PLANS: readonly PlanKey[] = ['pro', 'enterprise'];

export function isPlanKey(value: string): value is PlanKey {
  return value in PLANS;
}

export function isBillingInterval(value: string): value is BillingInterval {
  return value === 'monthly' || value === 'yearly';
}

export function getPlanPrice(plan: PlanKey, interval: BillingInterval): number | null {
  return PLANS[plan].pricing[interval];
}

export function getAnnualMonthlyEquivalent(plan: PlanKey): number | null {
  const yearly = PLANS[plan].pricing.yearly;
  if (yearly === null || yearly === 0) return null;
  return Math.round(yearly / 12);
}

export function getYearlySavingsPercent(plan: PlanKey): number | null {
  const { monthly, yearly } = PLANS[plan].pricing;
  if (monthly === null || yearly === null || monthly === 0) return null;

  const fullPrice = monthly * 12;
  return Math.round(((fullPrice - yearly) / fullPrice) * 100);
}

export function formatPlanPrice(amount: number | null): string {
  if (amount === null) return '—';

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount / 100);
}
