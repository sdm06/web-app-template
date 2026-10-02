'use server'

import { createClient } from '@/lib/supabase/server'
import { stripe, PLANS } from '@/lib/stripe/config'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'

export async function createCheckoutSession(priceId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: customer } = await supabase
    .from('stripe_customers')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single()

  let customerId = customer?.stripe_customer_id

  if (!customerId) {
    const newCustomer = await stripe.customers.create({
      email: user.email!,
      metadata: { supabase_user_id: user.id },
    })
    customerId = newCustomer.id

    await supabase
      .from('stripe_customers')
      .insert({ id: user.id, stripe_customer_id: customerId })
  }

  const origin = (await headers()).get('origin') || process.env.NEXT_PUBLIC_SITE_URL!

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/dashboard?success=true&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pricing?canceled=true`,
    subscription_data: {
      trial_period_days: 14,
      metadata: { supabase_user_id: user.id },
    },
    allow_promotion_codes: true,
    billing_address_collection: 'auto',
  })

  redirect(session.url!)
}

export async function createPortalSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: customer } = await supabase
    .from('stripe_customers')
    .select('stripe_customer_id')
    .eq('id', user.id)
    .single()

  if (!customer) {
    throw new Error('No Stripe customer found')
  }

  const origin = (await headers()).get('origin') || process.env.NEXT_PUBLIC_SITE_URL!

  const session = await stripe.billingPortal.sessions.create({
    customer: customer.stripe_customer_id,
    return_url: `${origin}/dashboard`,
  })

  redirect(session.url)
}

export async function getSubscriptionStatus() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { plan: 'free' as const, status: 'inactive' }
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!subscription) {
    return { plan: 'free' as const, status: 'inactive' }
  }

  const planKey = subscription.stripe_price_id
    ? Object.entries(PLANS).find(
        ([, plan]) =>
          'monthlyPriceId' in plan &&
          (plan.monthlyPriceId === subscription.stripe_price_id ||
            plan.yearlyPriceId === subscription.stripe_price_id)
      )?.[0]
    : 'free'

  return {
    plan: (planKey as keyof typeof PLANS) || 'free',
    status: subscription.status,
    currentPeriodEnd: subscription.stripe_current_period_end,
    cancelAtPeriodEnd: subscription.stripe_cancel_at_period_end,
  }
}

export async function cancelSubscription() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_subscription_id')
    .eq('id', user.id)
    .single()

  if (!subscription?.stripe_subscription_id) {
    throw new Error('No active subscription found')
  }

  await stripe.subscriptions.update(subscription.stripe_subscription_id, {
    cancel_at_period_end: true,
  })

  await supabase
    .from('subscriptions')
    .update({ stripe_cancel_at_period_end: true })
    .eq('id', user.id)

  return { success: true }
}

export async function reactivateSubscription() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('stripe_subscription_id')
    .eq('id', user.id)
    .single()

  if (!subscription?.stripe_subscription_id) {
    throw new Error('No subscription found')
  }

  await stripe.subscriptions.update(subscription.stripe_subscription_id, {
    cancel_at_period_end: false,
  })

  await supabase
    .from('subscriptions')
    .update({ stripe_cancel_at_period_end: false })
    .eq('id', user.id)

  return { success: true }
}