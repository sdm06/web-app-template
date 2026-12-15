import { fireEvent, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PricingCards } from '@/components/marketing/pricing-cards';
import { PLANS } from '@/lib/plans';
import { renderWithStore } from '@/test/test-utils';

vi.mock('@/lib/stripe/actions', () => ({
  startCheckout: vi.fn(),
}));

const plans = [PLANS.free, PLANS.pro, PLANS.enterprise];

describe('PricingCards', () => {
  it('renders every plan with monthly prices by default', () => {
    renderWithStore(<PricingCards plans={plans} />);

    expect(screen.getByRole('heading', { name: 'Free' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Pro' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Enterprise' })).toBeInTheDocument();
    expect(screen.getByText('$29')).toBeInTheDocument();
    expect(screen.getByText('$99')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Monthly' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('switches to yearly pricing', () => {
    renderWithStore(<PricingCards plans={plans} />);

    fireEvent.click(screen.getByRole('button', { name: 'Yearly' }));

    expect(screen.getByText('$279')).toBeInTheDocument();
    expect(screen.getByText('$949')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Yearly' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getAllByText(/billed yearly/)).toHaveLength(2);
  });

  it('marks the popular plan', () => {
    renderWithStore(<PricingCards plans={plans} />);

    expect(screen.getByText('Most popular')).toBeInTheDocument();
  });
});
