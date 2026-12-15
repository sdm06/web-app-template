'use client';

import { useCallback, useEffect, useMemo } from 'react';
import { PLANS, type PlanKey } from '@/lib/plans';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectSubscription,
  selectSubscriptionError,
  selectSubscriptionLoading,
} from '@/store/selectors';
import { fetchSubscription } from '@/store/slices/subscription-slice';

export function useSubscription() {
  const dispatch = useAppDispatch();
  const subscription = useAppSelector(selectSubscription);
  const loading = useAppSelector(selectSubscriptionLoading);
  const errorMessage = useAppSelector(selectSubscriptionError);
  const error = useMemo(() => (errorMessage ? new Error(errorMessage) : null), [errorMessage]);

  const refetch = useCallback(async () => {
    await dispatch(fetchSubscription());
  }, [dispatch]);

  useEffect(() => {
    void dispatch(fetchSubscription());
  }, [dispatch]);

  return { subscription, loading, error, refetch };
}

export function usePlanFeatures(plan: PlanKey | null) {
  if (!plan) return { features: [], limits: { projects: 0, teamMembers: 0 } };

  return {
    features: PLANS[plan].features,
    limits: PLANS[plan].limits,
  };
}
