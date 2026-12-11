'use client';

import { useCallback, useEffect, useState } from 'react';
import { PLANS, type PlanKey } from '@/lib/plans';
import type { SubscriptionSummary } from '@/types/subscription';

export function useSubscription() {
  const [subscription, setSubscription] = useState<SubscriptionSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSubscription = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/subscription');
      if (!response.ok) throw new Error('Failed to fetch subscription');
      setSubscription((await response.json()) as SubscriptionSummary);
      setError(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause : new Error('Unknown error'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchSubscription();
  }, [fetchSubscription]);

  return { subscription, loading, error, refetch: fetchSubscription };
}

export function usePlanFeatures(plan: PlanKey | null) {
  if (!plan) return { features: [], limits: { projects: 0, teamMembers: 0 } };

  return {
    features: PLANS[plan].features,
    limits: PLANS[plan].limits,
  };
}
