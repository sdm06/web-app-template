import { configureStore } from '@reduxjs/toolkit';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createClient } from '@/lib/supabase/client';
import reducer, { refreshUser } from '@/store/slices/auth-slice';

vi.mock('@/lib/demo', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/demo')>();
  return { ...actual, isDemoMode: false };
});

vi.mock('@/lib/supabase/client', () => ({
  createClient: vi.fn(),
}));

const mockedCreateClient = vi.mocked(createClient);

function mockGetUser(result: unknown) {
  const getUser = vi.fn().mockResolvedValue(result);
  mockedCreateClient.mockReturnValue({
    auth: { getUser },
  } as unknown as ReturnType<typeof createClient>);
  return getUser;
}

describe('auth slice outside demo mode', () => {
  beforeEach(() => {
    mockedCreateClient.mockReset();
  });

  it('starts signed out while loading', () => {
    const state = reducer(undefined, { type: 'init' });

    expect(state).toEqual({ user: null, loading: true, error: null });
  });

  it('maps a Supabase user into the app user shape', async () => {
    const getUser = mockGetUser({
      data: {
        user: {
          id: 'user-1',
          email: 'ada@example.com',
          user_metadata: { full_name: 'Ada Lovelace', role: 'admin' },
        },
      },
      error: null,
    });
    const store = configureStore({ reducer: { auth: reducer } });

    await store.dispatch(refreshUser());

    expect(getUser).toHaveBeenCalledOnce();
    expect(store.getState().auth.user).toEqual({
      id: 'user-1',
      email: 'ada@example.com',
      fullName: 'Ada Lovelace',
      avatarUrl: null,
      role: 'admin',
    });
    expect(store.getState().auth.loading).toBe(false);
  });

  it('stores an error when user loading fails', async () => {
    mockGetUser({ data: { user: null }, error: { message: 'Session expired' } });
    const store = configureStore({ reducer: { auth: reducer } });

    await store.dispatch(refreshUser());

    expect(store.getState().auth.user).toBeNull();
    expect(store.getState().auth.error).toBe('Session expired');
    expect(store.getState().auth.loading).toBe(false);
  });

  it('stores an error when the client throws', async () => {
    mockedCreateClient.mockImplementation(() => {
      throw new Error('Supabase is not configured');
    });
    const store = configureStore({ reducer: { auth: reducer } });

    await store.dispatch(refreshUser());

    expect(store.getState().auth.error).toBe('Supabase is not configured');
  });
});
