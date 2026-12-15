import { act, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DashboardHeader } from '@/components/dashboard/header';
import { makeStore } from '@/store';
import { setUser } from '@/store/slices/auth-slice';
import { renderWithStore } from '@/test/test-utils';

vi.mock('@/lib/auth/actions', () => ({
  signOut: vi.fn(),
}));

describe('DashboardHeader', () => {
  it('renders the signed-in demo user from the store', () => {
    renderWithStore(<DashboardHeader />);

    expect(screen.getByText('DU')).toBeInTheDocument();
  });

  it('updates when the store user changes', () => {
    const store = makeStore();
    renderWithStore(<DashboardHeader />, { store });

    act(() => {
      store.dispatch(
        setUser({
          id: 'user-1',
          email: 'ada@example.com',
          fullName: 'Ada Lovelace',
          avatarUrl: null,
          role: 'user',
        }),
      );
    });

    expect(screen.getByText('AL')).toBeInTheDocument();
  });
});
