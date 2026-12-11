'use server';

import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { demoSubscription, isDemoMode } from '@/lib/demo';
import { isBillingInterval, isPlanKey } from '@/lib/plans';
import { getPlanForPriceId, getStripePriceId } from '@/lib/stripe/prices';
import { getStripe, isStripeConfigured } from '@/lib/stripe/stripe';
import { createClient } from '@/lib/supabase/server';
import {
  EMPTY_SUBSCRIPTION,
  type SubscriptionStatus,
  type SubscriptionSummary,
} from '@/types/subscription';

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

const VALID_STATUSES: readonly SubscriptionStatus[] = [
  'active',
  'past_due',
  'canceled',
  'incomplete',
  'incomplete_expired',
  'trialing',
  'unpaid',
  'paused',
];

function toStatus(value: string | null): SubscriptionStatus | 'inactive' {
  return VALID_STATUSES.includes(value as SubscriptionStatus)
    ? (value as SubscriptionStatus)
    : 'inactive';
}

async function getOrigin(): Promise<string> {
  const headersList = await headers();
  return headersList.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login?redirectedFrom=%2Fpricing');
  }

  return { supabase, user };
}

async function getOrCreateCustomer(
  supabase: SupabaseServerClient,
  user: { id: string; email?: string },
) {
  const { data: existing } = await supabase
    .from('stripe_customers')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .maybeSingle();

  if (existing?.stripe_customer_id) {
    return existing.stripe_customer_id;
  }

  const customer = await getStripe().customers.create({
    email: user.email,
    metadata: { supabase_user_id: user.id },
  });

  const { error } = await supabase.from('stripe_customers').upsert({
    id: user.id,
    stripe_customer_id: customer.id,
  });

  if (error) {
    throw new Error(`Failed to store Stripe customer: ${error.message}`);
  }

  return customer.id;
}

/**
 * Create a Stripe Checkout session and redirect the user to it.
 *
 * Used as a `<form action={startCheckout}>`, so the browser posts the plan and
 * interval directly and no client-side secret handling is required.
 */
export async function startCheckout(formData: FormData) {
  const plan = String(formData.get('plan') ?? '');
  const interval = String(formData.get('interval') ?? 'monthly');

  if (!isPlanKey(plan) || plan === 'free' || !isBillingInterval(interval)) {
    throw new Error('Invalid plan or billing interval.');
  }

  if (isDemoMode) {
    redirect(`/dashboard?checkout=demo&plan=${plan}`);
  }

  if (!isStripeConfigured()) {
    throw new Error('Stripe is not configured. Set STRIPE_SECRET_KEY and price IDs.');
  }

  const { supabase, user } = await requireUser();
  const priceId = getStripePriceId(plan, interval);

  if (!priceId) {
    throw new Error(`Stripe price missing for ${plan} (${interval}).`);
  }

  const customerId = await getOrCreateCustomer(supabase, user);
  const origin = await getOrigin();

  const session = await getStripe().checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing?checkout=cancelled`,
    subscription_data: {
      trial_period_days: 14,
      metadata: { supabase_user_id: user.id },
    },
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
    client_reference_id: user.id,
  });

  if (!session.url) {
    throw new Error('Stripe did not return a checkout URL.');
  }

  redirect(session.url);
}

/** Open the Stripe Billing Portal for the signed-in customer. */
export async function openBillingPortal() {
  if (isDemoMode) {
    redirect('/dashboard/billing?portal=demo');
  }

  if (!isStripeConfigured()) {
    throw new Error('Stripe is not configured. Set STRIPE_SECRET_KEY.');
  }

  const { supabase, user } = await requireUser();
  const { data: customer } = await supabase
    .from('stripe_customers')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .maybeSingle();

  if (!customer?.stripe_customer_id) {
    redirect('/pricing');
  }

  const origin = await getOrigin();
  const session = await getStripe().billingPortal.sessions.create({
    customer: customer.stripe_customer_id,
    return_url: `${origin}/dashboard/billing`,
  });

  redirect(session.url);
}

/** Read the current user's subscription for server components and API routes. */
export async function getSubscriptionStatus(): Promise<SubscriptionSummary> {
  if (isDemoMode) {
    return demoSubscription;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return EMPTY_SUBSCRIPTION;
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_price_id, status, stripe_current_period_end, stripe_cancel_at_period_end')
    .eq('id', user.id)
    .maybeSingle();

  if (!subscription) {
    return EMPTY_SUBSCRIPTION;
  }

  return {
    plan: getPlanForPriceId(subscription.stripe_price_id),
    status: toStatus(subscription.status),
    currentPeriodEnd: subscription.stripe_current_period_end,
    cancelAtPeriodEnd: subscription.stripe_cancel_at_period_end ?? false,
  };
}

export async function cancelSubscription() {
  if (isDemoMode) {
    return { success: true as const };
  }

  const { supabase, user } = await requireUser();
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_subscription_id')
    .eq('id', user.id)
    .maybeSingle();

  if (!subscription?.stripe_subscription_id) {
    throw new Error('No active subscription found.');
  }

  await getStripe().subscriptions.update(subscription.stripe_subscription_id, {
    cancel_at_period_end: true,
  });

  await supabase
    .from('subscriptions')
    .update({ stripe_cancel_at_period_end: true })
    .eq('id', user.id);

  return { success: true as const };
}

export async function reactivateSubscription() {
  if (isDemoMode) {
    return { success: true as const };
  }

  const { supabase, user } = await requireUser();
  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_subscription_id')
    .eq('id', user.id)
    .maybeSingle();

  if (!subscription?.stripe_subscription_id) {
    throw new Error('No subscription found.');
  }

  await getStripe().subscriptions.update(subscription.stripe_subscription_id, {
    cancel_at_period_end: false,
  });

  await supabase
    .from('subscriptions')
    .update({ stripe_cancel_at_period_end: false })
    .eq('id', user.id);

  return { success: true as const };
}
