import { PLANS } from '@/lib/stripe/config';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Check, Gift, Zap, Crown } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

const planFeatures = {
  free: [
    'Up to 5 projects',
    'Basic analytics',
    'Community support',
    '1 team member',
    'API access (100 req/day)',
  ],
  pro: [
    'Unlimited projects',
    'Advanced analytics',
    'Priority email support',
    '10 team members',
    'API access (10,000 req/day)',
    'Custom domains',
    'SSO authentication',
    'Audit logs',
  ],
  enterprise: [
    'Everything in Pro',
    'Unlimited team members',
    '24/7 dedicated support',
    'Custom SLA',
    'On-premise deployment',
    'SSO/SAML',
    'Advanced audit logs',
    'Custom integrations',
    'Dedicated account manager',
  ],
};

const planIcons = {
  free: Gift,
  pro: Zap,
  enterprise: Crown,
};

export default function PricingPage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Simple, transparent <span className="text-primary">pricing</span>
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg">
            Choose the plan that's right for you. All plans include a 14-day free trial. No credit
            card required.
          </p>
        </div>
      </section>

      {/* Billing Toggle */}
      <section className="py-8">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="flex items-center justify-center gap-4">
            <span className="text-muted-foreground text-sm font-medium">Monthly</span>
            <Button variant="outline" size="sm" className="relative h-8 w-16">
              <span className="bg-primary absolute top-1/2 left-1 h-6 w-6 -translate-y-1/2 rounded-full" />
            </Button>
            <span className="text-sm font-medium">Yearly</span>
            <span className="text-xs font-medium text-green-500">Save 20%</span>
          </div>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="py-8 lg:py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {Object.entries(PLANS).map(([key, plan]) => {
              const Icon = planIcons[key as keyof typeof planIcons];
              const features = planFeatures[key as keyof typeof planFeatures];
              const isPopular = key === 'pro';

              return (
                <Card
                  key={key}
                  className={`relative flex flex-col ${
                    isPopular ? 'border-primary shadow-primary/10 shadow-lg' : ''
                  }`}
                >
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="bg-primary text-primary-foreground inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
                        Most Popular
                      </span>
                    </div>
                  )}

                  <CardHeader className="pb-4 text-center">
                    <div className="bg-primary/10 mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl">
                      <Icon className="text-primary h-7 w-7" />
                    </div>
                    <CardTitle>{plan.name}</CardTitle>
                    <CardDescription>{plan.description}</CardDescription>
                    <div className="mt-6 flex items-baseline justify-center gap-1">
                      <span className="text-4xl font-bold">
                        {plan.priceId ? formatCurrency(key === 'pro' ? 2900 : 9900) : '$0'}
                      </span>
                      <span className="text-muted-foreground">/month</span>
                    </div>
                    {plan.monthlyPriceId && plan.yearlyPriceId && (
                      <p className="mt-1 text-sm text-green-500">
                        ${formatCurrency(key === 'pro' ? 29000 : 99000)}/year (save 20%)
                      </p>
                    )}
                  </CardHeader>

                  <CardContent className="flex-1">
                    <ul className="space-y-3" role="list">
                      {features.map((feature, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <Check className="mt-0.5 h-5 w-5 shrink-0 text-green-500" />
                          <span className="text-sm">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>

                  <CardFooter className="flex flex-col gap-3">
                    <Button
                      asChild
                      className={isPopular ? 'bg-primary' : 'bg-secondary'}
                      variant={isPopular ? 'default' : 'outline'}
                    >
                      {key === 'free' ? (
                        <a href="/signup">Get Started Free</a>
                      ) : (
                        <a
                          href={`/api/checkout?priceId=${key === 'pro' ? plan.monthlyPriceId : plan.yearlyPriceId}`}
                        >
                          Start Free Trial
                        </a>
                      )}
                    </Button>
                    {key !== 'free' && (
                      <p className="text-muted-foreground text-center text-xs">
                        14-day free trial · No credit card required · Cancel anytime
                      </p>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="bg-muted/50 py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked <span className="text-primary">questions</span>
            </h2>
          </div>
          <dl className="mx-auto max-w-3xl space-y-6 text-left">
            {[
              {
                q: 'Can I change plans later?',
                a: 'Yes, you can upgrade or downgrade at any time. Upgrades take effect immediately, while downgrades take effect at the end of your billing period.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit cards (Visa, Mastercard, American Express) and PayPal through Stripe.',
              },
              {
                q: 'Is there a free trial?',
                a: 'Yes, all paid plans come with a 14-day free trial. No credit card required to start.',
              },
              {
                q: 'Can I cancel my subscription?',
                a: "Yes, you can cancel anytime from your billing dashboard. You'll maintain access until the end of your billing period.",
              },
              {
                q: 'Do you offer discounts for nonprofits or students?',
                a: 'Yes! Contact our sales team for special pricing for nonprofits, educational institutions, and startups.',
              },
              {
                q: 'What happens when my trial ends?',
                a: "You'll be prompted to choose a plan. If you don't upgrade, your account will be downgraded to the Free plan with limited features.",
              },
            ].map((faq, index) => (
              <div key={index} className="rounded-lg border p-6">
                <dt className="font-semibold">{faq.q}</dt>
                <dd className="text-muted-foreground mt-2">{faq.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Still have <span className="text-primary">questions?</span>
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-lg">
            Contact our sales team for custom pricing, enterprise features, or a personalized demo.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <a href="/contact">Contact Sales</a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="/docs">Read Documentation</a>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
