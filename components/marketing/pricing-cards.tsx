'use client';

import { Check, Crown, Gift, type LucideIcon, Zap } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  type BillingInterval,
  formatPlanPrice,
  getYearlySavingsPercent,
  type PlanDefinition,
  type PlanKey,
} from '@/lib/plans';
import { startCheckout } from '@/lib/stripe/actions';
import { cn } from '@/lib/utils';

const PLAN_ICONS: Record<PlanKey, LucideIcon> = {
  free: Gift,
  pro: Zap,
  enterprise: Crown,
};

function BillingToggle({
  interval,
  onChange,
}: {
  interval: BillingInterval;
  onChange: (interval: BillingInterval) => void;
}) {
  const maxSavings = Math.max(
    ...(['pro', 'enterprise'] as const).map((plan) => getYearlySavingsPercent(plan) ?? 0),
  );

  return (
    <div className="flex items-center justify-center gap-4">
      <button
        type="button"
        onClick={() => onChange('monthly')}
        aria-pressed={interval === 'monthly'}
        className={cn(
          'rounded-full px-4 py-2 text-sm font-medium transition-colors',
          interval === 'monthly'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        Monthly
      </button>
      <button
        type="button"
        onClick={() => onChange('yearly')}
        aria-pressed={interval === 'yearly'}
        className={cn(
          'rounded-full px-4 py-2 text-sm font-medium transition-colors',
          interval === 'yearly'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground',
        )}
      >
        Yearly
      </button>
      <span className="text-xs font-medium text-green-600 dark:text-green-400">
        Save up to {maxSavings}%
      </span>
    </div>
  );
}

function PlanPrice({ plan, interval }: { plan: PlanDefinition; interval: BillingInterval }) {
  if (plan.id === 'free') {
    return (
      <div className="mt-6 flex items-baseline justify-center gap-1">
        <span className="text-4xl font-bold">$0</span>
        <span className="text-muted-foreground">forever</span>
      </div>
    );
  }

  const amount = plan.pricing[interval];
  const monthlyEquivalent = plan.pricing.yearly ? Math.round(plan.pricing.yearly / 12) : null;
  const savings = getYearlySavingsPercent(plan.id);

  return (
    <div className="mt-6">
      <div className="flex items-baseline justify-center gap-1">
        <span className="text-4xl font-bold">{formatPlanPrice(amount)}</span>
        <span className="text-muted-foreground">/{interval === 'monthly' ? 'month' : 'year'}</span>
      </div>
      {interval === 'yearly' && monthlyEquivalent !== null ? (
        <p className="mt-1 text-sm text-green-600 dark:text-green-400">
          {formatPlanPrice(monthlyEquivalent)}/month billed yearly
          {savings !== null ? ` · save ${savings}%` : ''}
        </p>
      ) : (
        <p className="text-muted-foreground mt-1 text-sm">Billed monthly. Cancel anytime.</p>
      )}
    </div>
  );
}

export function PricingCards({ plans }: { plans: readonly PlanDefinition[] }) {
  const [interval, setInterval] = useState<BillingInterval>('monthly');

  return (
    <div className="space-y-10">
      <BillingToggle interval={interval} onChange={setInterval} />

      <div className="grid gap-8 lg:grid-cols-3">
        {plans.map((plan) => {
          const Icon = PLAN_ICONS[plan.id];
          const isPopular = plan.popular;

          return (
            <Card
              key={plan.id}
              className={cn(
                'relative flex flex-col',
                isPopular && 'border-primary shadow-primary/10 shadow-lg',
              )}
            >
              {isPopular ? (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="bg-primary text-primary-foreground inline-flex items-center rounded-full px-3 py-1 text-xs font-medium">
                    Most popular
                  </span>
                </div>
              ) : null}

              <CardHeader className="pb-4 text-center">
                <div className="bg-primary/10 mx-auto mb-4 flex size-14 items-center justify-center rounded-xl">
                  <Icon className="text-primary size-7" />
                </div>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <PlanPrice plan={plan} interval={interval} />
              </CardHeader>

              <CardContent className="flex-1">
                <ul className="space-y-3">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <Check className="mt-0.5 size-5 shrink-0 text-green-500" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter className="flex flex-col gap-3">
                {plan.id === 'free' ? (
                  <Button
                    asChild
                    variant="outline"
                    className={cn('w-full', isPopular && 'bg-primary')}
                  >
                    <Link href="/signup">Get started free</Link>
                  </Button>
                ) : (
                  <form action={startCheckout} className="w-full">
                    <input type="hidden" name="plan" value={plan.id} />
                    <input type="hidden" name="interval" value={interval} />
                    <SubmitButton
                      className="w-full"
                      variant={isPopular ? 'default' : 'outline'}
                      pendingLabel="Opening checkout..."
                    >
                      Start free trial
                    </SubmitButton>
                  </form>
                )}
                {plan.id !== 'free' ? (
                  <p className="text-muted-foreground text-center text-xs">
                    14-day free trial · Cancel anytime
                  </p>
                ) : null}
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
