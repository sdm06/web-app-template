import type Stripe from 'stripe'

export type SubscriptionStatus =
  | 'active'
  | 'past_due'
  | 'canceled'
  | 'incomplete'
  | 'incomplete_expired'
  | 'trialing'
  | 'unpaid'

export interface PlanConfig {
  name: string
  description: string
  priceId: string | null
  monthlyPriceId?: string
  yearlyPriceId?: string
  features: string[]
  limits: {
    projects: number
    teamMembers: number
  }
}

export interface SubscriptionData {
  plan: keyof typeof import('@/lib/stripe/config').PLANS
  status: SubscriptionStatus
  currentPeriodEnd: string | null
  cancelAtPeriodEnd: boolean
}

export interface CheckoutSessionParams {
  priceId: string
  successUrl: string
  cancelUrl: string
  customerId?: string
  metadata?: Record<string, string>
}

export interface PortalSessionParams {
  customerId: string
  returnUrl: string
}

export type StripeWebhookEvent =
  | 'customer.subscription.created'
  | 'customer.subscription.updated'
  | 'customer.subscription.deleted'
  | 'customer.created'
  | 'customer.updated'
  | 'invoice.payment_failed'
  | 'checkout.session.completed'
  | 'product.created'
  | 'product.updated'
  | 'product.deleted'
  | 'price.created'
  | 'price.updated'
  | 'price.deleted'

export interface WebhookHandlerContext {
  supabase: ReturnType<typeof import('@/lib/supabase/service').createServiceClient>
  stripe: typeof import('@/lib/stripe/config').stripe
}

export type StripeErrorCode =
  | 'card_declined'
  | 'expired_card'
  | 'incorrect_cvc'
  | 'incorrect_number'
  | 'incorrect_zip'
  | 'invalid_cvc'
  | 'invalid_expiry_month'
  | 'invalid_expiry_year'
  | 'invalid_number'
  | 'missing'
  | 'processing_error'
  | 'rate_limit'
  | 'authentication_required'