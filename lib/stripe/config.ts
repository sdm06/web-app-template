import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  appInfo: {
    name: 'SaaS Boilerplate',
    version: '1.0.0',
    url: 'https://github.com/your-org/saas-boilerplate',
  },
  typescript: true,
})

export const PLANS = {
  free: {
    name: 'Free',
    description: 'Perfect for getting started',
    priceId: null,
    features: ['Up to 5 projects', 'Basic analytics', 'Community support', '1 team member'],
    limits: { projects: 5, teamMembers: 1 },
  },
  pro: {
    name: 'Pro',
    description: 'For growing teams',
    monthlyPriceId: process.env.STRIPE_PRICE_PRO_MONTHLY!,
    yearlyPriceId: process.env.STRIPE_PRICE_PRO_YEARLY!,
    features: [
      'Unlimited projects',
      'Advanced analytics',
      'Priority support',
      '10 team members',
      'Custom integrations',
      'API access',
    ],
    limits: { projects: -1, teamMembers: 10 },
  },
  enterprise: {
    name: 'Enterprise',
    description: 'For large organizations',
    monthlyPriceId: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY!,
    yearlyPriceId: process.env.STRIPE_PRICE_ENTERPRISE_YEARLY!,
    features: [
      'Everything in Pro',
      'Unlimited team members',
      'Dedicated support',
      'Custom SLA',
      'On-premise deployment',
      'SSO/SAML',
      'Audit logs',
    ],
    limits: { projects: -1, teamMembers: -1 },
  },
} as const

export type PlanKey = keyof typeof PLANS
export type Plan = (typeof PLANS)[PlanKey]