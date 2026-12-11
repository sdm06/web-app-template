/**
 * Explicit demo mode.
 *
 * When enabled, the app skips Supabase/Stripe network calls and renders typed
 * mock data, so a fresh clone works without any backend configuration.
 * Demo mode is on unless NEXT_PUBLIC_DEMO_MODE is exactly "false", which keeps
 * a fresh clone (and CI builds without secrets) fully usable. Set it to false
 * in production once Supabase and Stripe are configured.
 */
export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';

export interface DemoUser {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  role: 'user' | 'admin' | 'owner';
}

export const demoUser: DemoUser = {
  id: '00000000-0000-4000-8000-000000000000',
  email: 'demo@example.com',
  fullName: 'Demo User',
  avatarUrl: null,
  role: 'admin',
};

export interface DemoSubscription {
  plan: 'pro';
  status: 'active';
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export const demoSubscription: DemoSubscription = {
  plan: 'pro',
  status: 'active',
  currentPeriodEnd: '2027-01-15T00:00:00.000Z',
  cancelAtPeriodEnd: false,
};
