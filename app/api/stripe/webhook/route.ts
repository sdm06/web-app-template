import { headers } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe/config';
import { createServiceClient } from '@/lib/supabase/service';
import type Stripe from 'stripe';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

/**
 * As of API version 2026-09-30.endive the billing period lives on the
 * subscription *item* rather than on the subscription itself. This reads it
 * from the first item, which is all a single-price subscription needs.
 */
function getCurrentPeriodEnd(subscription: Stripe.Subscription): number | null {
  return subscription.items.data[0]?.current_period_end ?? null;
}

/**
 * Invoices no longer carry a top-level `subscription` field; it moved under
 * `parent.subscription_details`.
 */
function getInvoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const subscription = invoice.parent?.subscription_details?.subscription;
  return typeof subscription === 'string' ? subscription : (subscription?.id ?? null);
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = (await headers()).get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const supabase = createServiceClient();

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionChange(supabase, subscription);
        break;
      }
      case 'customer.created':
      case 'customer.updated': {
        const customer = event.data.object as Stripe.Customer;
        await handleCustomerChange(supabase, customer);
        break;
      }
      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        await handlePaymentFailed(supabase, invoice);
        break;
      }
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutComplete(supabase, session);
        break;
      }
      case 'product.created':
      case 'product.updated':
      case 'product.deleted': {
        const product = event.data.object as Stripe.Product;
        await handleProductChange(supabase, product);
        break;
      }
      case 'price.created':
      case 'price.updated': {
        const price = event.data.object as Stripe.Price;
        await handlePriceChange(supabase, price);
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}

async function handleSubscriptionChange(
  supabase: ReturnType<typeof createServiceClient>,
  subscription: Stripe.Subscription
) {
  const userId = subscription.metadata?.supabase_user_id;
  if (!userId) return;

  const priceId = subscription.items.data[0]?.price.id;
  const status = subscription.status;

  const { error } = await supabase.from('subscriptions').upsert({
    id: userId,
    stripe_subscription_id: subscription.id,
    stripe_price_id: priceId,
    stripe_current_period_end: getCurrentPeriodEnd(subscription)
      ? new Date(getCurrentPeriodEnd(subscription)! * 1000).toISOString()
      : new Date().toISOString(),
    stripe_cancel_at_period_end: subscription.cancel_at_period_end,
    status,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Subscription upsert error:', error);
}

async function handleCustomerChange(
  supabase: ReturnType<typeof createServiceClient>,
  customer: Stripe.Customer
) {
  const userId = customer.metadata?.supabase_user_id;
  if (!userId) return;

  const { error } = await supabase.from('stripe_customers').upsert({
    id: userId,
    stripe_customer_id: customer.id,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Customer upsert error:', error);
}

async function handlePaymentFailed(
  supabase: ReturnType<typeof createServiceClient>,
  invoice: Stripe.Invoice
) {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const { data: subscription } = await supabase
    .from('subscriptions')
    .select('id')
    .eq('stripe_subscription_id', subscriptionId)
    .single();

  if (!subscription) return;

  const { error } = await supabase
    .from('subscriptions')
    .update({ status: 'past_due', updated_at: new Date().toISOString() })
    .eq('id', subscription.id);

  if (error) console.error('Payment failed update error:', error);
}

async function handleCheckoutComplete(
  supabase: ReturnType<typeof createServiceClient>,
  session: Stripe.Checkout.Session
) {
  if (session.mode !== 'subscription') return;

  const subscriptionId = session.subscription as string;
  const customerId = session.customer as string;
  const userId = session.metadata?.supabase_user_id;

  if (!userId) return;

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const priceId = subscription.items.data[0]?.price.id;

  await supabase.from('stripe_customers').upsert({
    id: userId,
    stripe_customer_id: customerId,
    updated_at: new Date().toISOString(),
  });

  await supabase.from('subscriptions').upsert({
    id: userId,
    stripe_subscription_id: subscriptionId,
    stripe_price_id: priceId,
    stripe_current_period_end: getCurrentPeriodEnd(subscription)
      ? new Date(getCurrentPeriodEnd(subscription)! * 1000).toISOString()
      : new Date().toISOString(),
    stripe_cancel_at_period_end: subscription.cancel_at_period_end,
    status: subscription.status,
    updated_at: new Date().toISOString(),
  });
}

async function handleProductChange(
  supabase: ReturnType<typeof createServiceClient>,
  product: Stripe.Product
) {
  const { error } = await supabase.from('products').upsert({
    id: product.id,
    active: product.active,
    name: product.name,
    description: product.description,
    image: product.images[0] || null,
    metadata: product.metadata,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Product upsert error:', error);
}

async function handlePriceChange(
  supabase: ReturnType<typeof createServiceClient>,
  price: Stripe.Price
) {
  if (!price.product) return;

  const { error } = await supabase.from('prices').upsert({
    id: price.id,
    product_id: price.product as string,
    active: price.active,
    currency: price.currency,
    type: price.type,
    interval: price.recurring?.interval || null,
    interval_count: price.recurring?.interval_count || 1,
    unit_amount: price.unit_amount,
    trial_period_days: price.recurring?.trial_period_days || 0,
    metadata: price.metadata,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Price upsert error:', error);
}
