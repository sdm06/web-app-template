import { describe, expect, it } from 'vitest';
import {
  formatPlanPrice,
  getAnnualMonthlyEquivalent,
  getPlanPrice,
  getYearlySavingsPercent,
  isBillingInterval,
  isPlanKey,
  PLANS,
} from '@/lib/plans';

describe('plans', () => {
  it('exposes all plan keys', () => {
    expect(Object.keys(PLANS)).toEqual(['free', 'pro', 'enterprise']);
  });

  it('validates plan and interval inputs', () => {
    expect(isPlanKey('pro')).toBe(true);
    expect(isPlanKey('unknown')).toBe(false);
    expect(isBillingInterval('monthly')).toBe(true);
    expect(isBillingInterval('weekly')).toBe(false);
  });

  it('returns prices in cents', () => {
    expect(getPlanPrice('free', 'monthly')).toBe(0);
    expect(getPlanPrice('pro', 'monthly')).toBe(2900);
    expect(getPlanPrice('pro', 'yearly')).toBe(27900);
  });

  it('formats cents as whole-dollar currency', () => {
    expect(formatPlanPrice(0)).toBe('$0');
    expect(formatPlanPrice(2900)).toBe('$29');
    expect(formatPlanPrice(27900)).toBe('$279');
    expect(formatPlanPrice(null)).toBe('—');
  });

  it('derives the annual monthly equivalent', () => {
    expect(getAnnualMonthlyEquivalent('pro')).toBe(2325);
    expect(getAnnualMonthlyEquivalent('enterprise')).toBe(7908);
    expect(getAnnualMonthlyEquivalent('free')).toBeNull();
  });

  it('calculates yearly savings', () => {
    expect(getYearlySavingsPercent('pro')).toBe(20);
    expect(getYearlySavingsPercent('enterprise')).toBe(20);
    expect(getYearlySavingsPercent('free')).toBeNull();
  });
});
