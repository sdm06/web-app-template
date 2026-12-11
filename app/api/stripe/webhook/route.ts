import { headers } from 'next/headers';
import { type NextRequest, NextResponse } from 'next/server';
import type Stripe from 'stripe';
import { getStripe, isStripeConfigured } from '@/lib/stripe/stripe';
import { createServiceClient } from '@/lib/supabase/service';

export const runtime = 'nodejs';

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

type ServiceClient = ReturnType<typeof createServiceClient>;

/** Current period end lives on the subscription item in the 2026 API. */
function getCurrentPeriodEnd(subscription: Stripe.Subscription): number | null {
  return subscription.items.data[0]?.current_period_end ?? null;
}

/** Invoices expose the subscription under parent.subscription_details. */
function getInvoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  const subscription = invoice.parent?.subscription_details?.subscription;
  return typeof subscription === 'string' ? subscription : (subscription?.id ?? null);
}

async function resolveUserId(
  supabase: ServiceClient,
  customerId: string | null,
  metadataUserId: string | undefined,
): Promise<string | null> {
  if (metadataUserId) return metadataUserId;
  if (!customerId) return null;

  const { data } = await supabase
    .from('stripe_customers')
    .select('id')
    .eq('stripe_customer_id', customerId)
    .maybeSingle();

  return data?.id ?? null;
}

function serializeSubscription(subscription: Stripe.Subscription) {
  const periodEnd = getCurrentPeriodEnd(subscription);

  return {
    stripe_subscription_id: subscription.id,
    stripe_price_id: subscription.items.data[0]?.price.id ?? null,
    stripe_current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
    stripe_cancel_at_period_end: subscription.cancel_at_period_end,
    status: subscription.status,
    updated_at: new Date().toISOString(),
  };
}

async function syncSubscription(supabase: ServiceClient, subscription: Stripe.Subscription) {
  const customerId =
    typeof subscription.customer === 'string' ? subscription.customer : subscription.customer.id;
  const userId = await resolveUserId(supabase, customerId, subscription.metadata.supabase_user_id);

  if (!userId) return;

  const { error } = await supabase.from('subscriptions').upsert({
    id: userId,
    ...serializeSubscription(subscription),
  });

  if (error) console.error('Subscription upsert error:', error.message);
}

async function syncCustomer(supabase: ServiceClient, customer: Stripe.Customer) {
  const userId = customer.metadata.supabase_user_id;
  if (!userId) return;

  const { error } = await supabase.from('stripe_customers').upsert({
    id: userId,
    stripe_customer_id: customer.id,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Customer upsert error:', error.message);
}

async function handleInvoice(supabase: ServiceClient, invoice: Stripe.Invoice) {
  const subscriptionId = getInvoiceSubscriptionId(invoice);
  if (!subscriptionId) return;

  const status = invoice.status === 'paid' ? 'active' : 'past_due';

  const { error } = await supabase
    .from('subscriptions')
    .update({ status, updated_at: new Date().toISOString() })
    .eq('stripe_subscription_id', subscriptionId);

  if (error) console.error('Invoice sync error:', error.message);
}

async function handleCheckoutComplete(supabase: ServiceClient, session: Stripe.Checkout.Session) {
  if (session.mode !== 'subscription' || !session.subscription) return;

  const subscriptionId =
    typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
  const customerId =
    typeof session.customer === 'string' ? session.customer : (session.customer?.id ?? null);
  const userId = await resolveUserId(supabase, customerId, session.metadata?.supabase_user_id);

  if (!userId) return;

  if (customerId) {
    const { error } = await supabase.from('stripe_customers').upsert({
      id: userId,
      stripe_customer_id: customerId,
      updated_at: new Date().toISOString(),
    });

    if (error) console.error('Customer upsert error:', error.message);
  }

  const subscription = await getStripe().subscriptions.retrieve(subscriptionId);
  await syncSubscription(supabase, subscription);
}

async function syncProduct(supabase: ServiceClient, product: Stripe.Product) {
  const { error } = await supabase.from('products').upsert({
    id: product.id,
    active: product.active,
    name: product.name,
    description: product.description,
    image: product.images[0] ?? null,
    metadata: product.metadata,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Product upsert error:', error.message);
}

async function deactivateProduct(supabase: ServiceClient, productId: string) {
  const { error } = await supabase
    .from('products')
    .update({ active: false, updated_at: new Date().toISOString() })
    .eq('id', productId);

  if (error) console.error('Product deactivate error:', error.message);
}

async function syncPrice(supabase: ServiceClient, price: Stripe.Price) {
  const productId = typeof price.product === 'string' ? price.product : price.product.id;

  const { error } = await supabase.from('prices').upsert({
    id: price.id,
    product_id: productId,
    active: price.active,
    currency: price.currency,
    type: price.type,
    interval: price.recurring?.interval ?? null,
    interval_count: price.recurring?.interval_count ?? 1,
    unit_amount: price.unit_amount,
    trial_period_days: price.recurring?.trial_period_days ?? 0,
    metadata: price.metadata,
    updated_at: new Date().toISOString(),
  });

  if (error) console.error('Price upsert error:', error.message);
}

async function deactivatePrice(supabase: ServiceClient, priceId: string) {
  const { error } = await supabase
    .from('prices')
    .update({ active: false, updated_at: new Date().toISOString() })
    .eq('id', priceId);

  if (error) console.error('Price deactivate error:', error.message);
}

export async function POST(request: NextRequest) {
  if (!webhookSecret || !isStripeConfigured()) {
    return NextResponse.json({ error: 'Stripe webhook is not configured' }, { status: 500 });
  }

  const signature = (await headers()).get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing Stripe signature' }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
  } catch (error) {
    console.error('Webhook signature verification failed:', error);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const supabase = createServiceClient();

  try {
    switch (event.type) {
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted':
        await syncSubscription(supabase, event.data.object);
        break;
      case 'customer.created':
      case 'customer.updated':
        await syncCustomer(supabase, event.data.object);
        break;
      case 'invoice.paid':
      case 'invoice.payment_failed':
        await handleInvoice(supabase, event.data.object);
        break;
      case 'checkout.session.completed':
        await handleCheckoutComplete(supabase, event.data.object);
        break;
      case 'product.created':
      case 'product.updated':
        await syncProduct(supabase, event.data.object);
        break;
      case 'product.deleted':
        await deactivateProduct(supabase, event.data.object.id);
        break;
      case 'price.created':
      case 'price.updated':
        await syncPrice(supabase, event.data.object);
        break;
      case 'price.deleted':
        await deactivatePrice(supabase, event.data.object.id);
        break;
      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}
