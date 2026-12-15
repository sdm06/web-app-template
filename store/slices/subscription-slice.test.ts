import { describe, expect, it, vi } from 'vitest';
import { demoSubscription } from '@/lib/demo';
import { makeStore } from '@/store';
import {
  selectSubscription,
  selectSubscriptionError,
  selectSubscriptionLoading,
} from '@/store/selectors';
import reducer, { clearSubscription, fetchSubscription } from '@/store/slices/subscription-slice';

describe('subscription slice', () => {
  it('starts empty and loading', () => {
    const state = reducer(undefined, { type: 'init' });

    expect(state).toEqual({ subscription: null, loading: true, error: null });
  });

  it('loads the current subscription', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => demoSubscription,
    });
    vi.stubGlobal('fetch', fetchMock);
    const store = makeStore();

    await store.dispatch(fetchSubscription());

    expect(fetchMock).toHaveBeenCalledWith('/api/subscription');
    expect(selectSubscription(store.getState())).toEqual(demoSubscription);
    expect(selectSubscriptionLoading(store.getState())).toBe(false);
    expect(selectSubscriptionError(store.getState())).toBeNull();

    vi.unstubAllGlobals();
  });

  it('records an error for a failed request', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));
    const store = makeStore();

    await store.dispatch(fetchSubscription());

    expect(selectSubscription(store.getState())).toBeNull();
    expect(selectSubscriptionError(store.getState())).toBe('Failed to fetch subscription');
    expect(selectSubscriptionLoading(store.getState())).toBe(false);

    vi.unstubAllGlobals();
  });

  it('records an error when fetch rejects', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network down')));
    const store = makeStore();

    await store.dispatch(fetchSubscription());

    expect(selectSubscriptionError(store.getState())).toBe('Network down');

    vi.unstubAllGlobals();
  });

  it('clears the subscription', () => {
    const state = reducer(
      { subscription: demoSubscription, loading: false, error: null },
      clearSubscription(),
    );

    expect(state).toEqual({ subscription: null, loading: true, error: null });
  });
});
