import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { makeStore } from '@/store';
import reducer, { demoAppUser, refreshUser, resetAuth, setUser } from '@/store/slices/auth-slice';

describe('auth slice', () => {
  it('starts with the demo user when demo mode is enabled', () => {
    const state = reducer(undefined, { type: 'init' });

    expect(state.user).toEqual(demoAppUser);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
  });

  it('sets and clears the signed-in user', () => {
    const user = { ...demoAppUser, id: 'user-1', fullName: 'Ada Lovelace' };

    const signedIn = reducer(undefined, setUser(user));
    expect(signedIn.user).toEqual(user);
    expect(signedIn.loading).toBe(false);

    const signedOut = reducer(signedIn, setUser(null));
    expect(signedOut.user).toBeNull();
  });

  it('resets to the initial state', () => {
    const state = reducer(undefined, resetAuth());

    expect(state).toEqual(reducer(undefined, { type: 'init' }));
  });

  it('tracks the refresh lifecycle', () => {
    const pending = reducer(undefined, refreshUser.pending('request-1'));
    expect(pending.loading).toBe(true);
    expect(pending.error).toBeNull();

    const fulfilled = reducer(pending, refreshUser.fulfilled(null, 'request-1'));
    expect(fulfilled.loading).toBe(false);
    expect(fulfilled.user).toBeNull();

    const rejected = reducer(
      fulfilled,
      refreshUser.rejected(new Error('boom'), 'request-2', undefined, 'Could not load'),
    );
    expect(rejected.loading).toBe(false);
    expect(rejected.error).toBe('Could not load');
  });

  it('refreshes to the demo user in demo mode', async () => {
    const store = configureStore({ reducer: { auth: reducer } });

    await store.dispatch(refreshUser());

    expect(store.getState().auth.user).toEqual(demoAppUser);
    expect(store.getState().auth.error).toBeNull();
  });

  it('is exposed by the app store', async () => {
    const store = makeStore();

    await store.dispatch(refreshUser());

    expect(store.getState().auth.user?.email).toBe('demo@example.com');
  });
});
