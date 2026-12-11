import { ArrowUpRight, Calendar, CreditCard } from 'lucide-react';
import { SubmitButton } from '@/components/forms/submit-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { isDemoMode } from '@/lib/demo';
import { PLAN_KEYS, PLANS } from '@/lib/plans';
import { getSubscriptionStatus, openBillingPortal, startCheckout } from '@/lib/stripe/actions';
import { formatDate } from '@/lib/utils';
import { billingPageData } from './billing';

interface BillingPageProps {
  searchParams: Promise<{ portal?: string; checkout?: string }>;
}

export default async function BillingPage({ searchParams }: BillingPageProps) {
  const [subscription, params] = await Promise.all([getSubscriptionStatus(), searchParams]);
  const currentPlan = PLANS[subscription.plan];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{billingPageData.title}</h1>
        <p className="text-muted-foreground">{billingPageData.description}</p>
      </div>

      {isDemoMode ? (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
          <p className="font-medium">{billingPageData.demoNotice.title}</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {billingPageData.demoNotice.description}
          </p>
        </div>
      ) : null}

      {params.portal === 'demo' ? (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 text-sm">
          The billing portal is simulated in demo mode.
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Current plan</CardTitle>
              <CardDescription>Your active subscription</CardDescription>
            </div>
            <Badge variant={subscription.plan === 'free' ? 'secondary' : 'default'}>
              {currentPlan.name}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="bg-muted/50 flex items-center gap-4 rounded-lg p-4">
              <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
                <CreditCard className="text-primary size-6" />
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-lg font-semibold capitalize">{subscription.status}</p>
              </div>
            </div>

            {subscription.currentPeriodEnd ? (
              <div className="bg-muted/50 flex items-center gap-4 rounded-lg p-4">
                <div className="flex size-12 items-center justify-center rounded-lg bg-green-500/10">
                  <Calendar className="size-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Renewal date</p>
                  <p className="text-lg font-semibold">
                    {formatDate(subscription.currentPeriodEnd)}
                  </p>
                </div>
              </div>
            ) : null}

            {subscription.cancelAtPeriodEnd ? (
              <div className="flex items-center gap-4 rounded-lg bg-orange-500/10 p-4">
                <div className="flex size-12 items-center justify-center rounded-lg bg-orange-500/10">
                  <ArrowUpRight className="size-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Cancels</p>
                  <p className="text-lg font-semibold">
                    {subscription.currentPeriodEnd
                      ? formatDate(subscription.currentPeriodEnd)
                      : 'End of period'}
                  </p>
                </div>
              </div>
            ) : null}
          </div>

          <Separator />

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">Manage your subscription</p>
              <p className="text-muted-foreground text-sm">
                {billingPageData.portalNotice.description}
              </p>
            </div>
            <form action={openBillingPortal}>
              <SubmitButton pendingLabel="Opening portal...">Open billing portal</SubmitButton>
            </form>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{billingPageData.planComparisonTitle}</CardTitle>
          <CardDescription>{billingPageData.planComparisonDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {PLAN_KEYS.map((key) => {
              const plan = PLANS[key];
              const isCurrent = key === subscription.plan;

              return (
                <div
                  key={key}
                  className={
                    isCurrent
                      ? 'border-primary bg-primary/5 relative rounded-lg border p-6'
                      : 'border-border hover:border-primary/50 relative rounded-lg border p-6 transition-colors'
                  }
                >
                  {isCurrent ? (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge>Current plan</Badge>
                    </div>
                  ) : null}

                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold">{plan.name}</h3>
                      <p className="text-muted-foreground text-sm">{plan.description}</p>
                    </div>

                    <ul className="space-y-2 text-sm">
                      {plan.features.map((feature) => (
                        <li key={feature}>· {feature}</li>
                      ))}
                    </ul>

                    {isCurrent ? (
                      <Button variant="outline" className="w-full" disabled>
                        Current plan
                      </Button>
                    ) : key === 'free' ? (
                      <p className="text-muted-foreground text-center text-xs">
                        Downgrade from the billing portal.
                      </p>
                    ) : (
                      <form action={startCheckout}>
                        <input type="hidden" name="plan" value={key} />
                        <input type="hidden" name="interval" value="monthly" />
                        <SubmitButton
                          variant={key === 'pro' ? 'default' : 'outline'}
                          className="w-full"
                          pendingLabel="Opening checkout..."
                        >
                          Upgrade to {plan.name}
                        </SubmitButton>
                      </form>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
