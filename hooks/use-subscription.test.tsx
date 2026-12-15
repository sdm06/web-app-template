import { fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useSubscription } from '@/hooks/use-subscription';
import { demoSubscription } from '@/lib/demo';
import { renderWithStore } from '@/test/test-utils';

function SubscriptionConsumer() {
  const { subscription, loading, error, refetch } = useSubscription();

  if (loading) return <p>Loading subscription</p>;
  if (error) return <p role="alert">{error.message}</p>;

  return (
    <div>
      <p>
        {subscription?.plan} {subscription?.status}
      </p>
      <button type="button" onClick={() => void refetch()}>
        Refetch
      </button>
    </div>
  );
}

describe('useSubscription', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads the subscription into the store', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => demoSubscription,
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithStore(<SubscriptionConsumer />);

    expect(screen.getByText('Loading subscription')).toBeInTheDocument();
    expect(await screen.findByText('pro active')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith('/api/subscription');
  });

  it('refetches on demand', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => demoSubscription,
    });
    vi.stubGlobal('fetch', fetchMock);

    renderWithStore(<SubscriptionConsumer />);
    await screen.findByText('pro active');

    fireEvent.click(screen.getByRole('button', { name: 'Refetch' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
  });

  it('surfaces a request error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 401 }));

    renderWithStore(<SubscriptionConsumer />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch subscription');
  });
});
