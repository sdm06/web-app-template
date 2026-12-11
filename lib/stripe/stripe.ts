import 'server-only';
import Stripe from 'stripe';

/**
 * Server-only Stripe client.
 *
 * Never import this module from a client component. Plan metadata lives in
 * `lib/plans.ts`; checkout price IDs are resolved in `lib/stripe/prices.ts`.
 */
let client: Stripe | null = null;

export function getStripe(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error(
      'Stripe is not configured. Set STRIPE_SECRET_KEY, or keep NEXT_PUBLIC_DEMO_MODE enabled.',
    );
  }

  client ??= new Stripe(secretKey, {
    apiVersion: '2026-11-18.endive',
    appInfo: {
      name: 'SaaS Boilerplate',
      version: '1.0.0',
    },
    typescript: true,
  });

  return client;
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
