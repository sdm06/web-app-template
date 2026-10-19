'use client';

import { useState, useEffect } from 'react';
import type { PlanKey } from '@/lib/stripe/config';

interface SubscriptionData {
  plan: PlanKey;
  status: string;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
}

export function useSubscription() {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchSubscription = async () => {
    try {
      const response = await fetch('/api/subscription');
      if (!response.ok) throw new Error('Failed to fetch subscription');
      const data = await response.json();
      setSubscription(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial data fetch: state is only updated asynchronously once the
    // request resolves, so this does not cause cascading synchronous renders.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSubscription();
  }, []);

  return { subscription, loading, error, refetch: fetchSubscription };
}

export function usePlanFeatures(plan: PlanKey | null) {
  if (!plan) return { features: [], limits: { projects: 0, teamMembers: 0 } };

  // This would be imported from your config
  // For now, returning a basic structure
  return {
    features: [],
    limits: { projects: 0, teamMembers: 0 },
  };
}
