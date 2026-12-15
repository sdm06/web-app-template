import { act, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AuthProvider, useAuth } from '@/hooks/use-auth';
import { makeStore } from '@/store';
import { setUser } from '@/store/slices/auth-slice';
import { renderWithStore } from '@/test/test-utils';

function AuthConsumer() {
  const { user, loading } = useAuth();

  if (loading) return <p>Loading user</p>;
  return <p>{user?.fullName ?? 'Signed out'}</p>;
}

describe('useAuth', () => {
  it('reads the demo user from the Redux store', () => {
    renderWithStore(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
    );

    expect(screen.getByText('Demo User')).toBeInTheDocument();
  });

  it('re-renders when the store user changes', () => {
    const store = makeStore();
    renderWithStore(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
      { store },
    );

    act(() => {
      store.dispatch(
        setUser({
          id: 'user-2',
          email: 'ada@example.com',
          fullName: 'Ada Lovelace',
          avatarUrl: null,
          role: 'user',
        }),
      );
    });

    expect(screen.getByText('Ada Lovelace')).toBeInTheDocument();
    expect(screen.queryByText('Demo User')).not.toBeInTheDocument();
  });

  it('shows a signed-out state when the store has no user', () => {
    const store = makeStore();
    act(() => {
      store.dispatch(setUser(null));
    });

    renderWithStore(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>,
      { store },
    );

    expect(screen.getByText('Signed out')).toBeInTheDocument();
  });
});
