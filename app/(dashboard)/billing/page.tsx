'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useSubscription } from '@/hooks/use-subscription'
import { createPortalSession } from '@/lib/stripe/actions'
import { PLANS } from '@/lib/stripe/config'
import { Check, X, Loader2, CreditCard, Calendar, ArrowUpRight } from 'lucide-react'
import { formatCurrency, formatDate } from '@/lib/utils'
import { useState } from 'react'
import { toast } from 'sonner'

export default function BillingPage() {
  const { subscription, loading, refetch } = useSubscription()
  const [portalLoading, setPortalLoading] = useState(false)

  const handleOpenPortal = async () => {
    setPortalLoading(true)
    try {
      await createPortalSession()
    } catch (error) {
      toast.error('Failed to open billing portal')
    } finally {
      setPortalLoading(false)
    }
  }

  const currentPlan = subscription?.plan || 'free'
  const planConfig = PLANS[currentPlan]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Billing</h1>
        <p className="text-muted-foreground">Manage your subscription and billing details</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Current Plan</CardTitle>
              <CardDescription>Your active subscription plan</CardDescription>
            </div>
            <Badge variant={currentPlan === 'free' ? 'secondary' : 'default'}>
              {planConfig.name}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <CreditCard className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">Status</p>
                <p className="text-lg font-semibold capitalize">{subscription?.status || 'inactive'}</p>
              </div>
            </div>
            {subscription?.currentPeriodEnd && (
              <div className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Renewal Date</p>
                  <p className="text-lg font-semibold">{formatDate(subscription.currentPeriodEnd)}</p>
                </div>
              </div>
            )}
            {subscription?.cancelAtPeriodEnd && (
              <div className="flex items-center gap-4 p-4 rounded-lg bg-orange-500/10">
                <div className="h-12 w-12 rounded-lg bg-orange-500/10 flex items-center justify-center">
                  <ArrowUpRight className="h-6 w-6 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm font-medium">Cancels</p>
                  <p className="text-lg font-semibold">
                    {subscription.currentPeriodEnd ? formatDate(subscription.currentPeriodEnd) : 'End of period'}
                  </p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Manage your subscription</p>
              <p className="text-sm text-muted-foreground">
                Update payment method, change plans, or cancel subscription
              </p>
            </div>
            <Button onClick={handleOpenPortal} disabled={portalLoading}>
              {portalLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Opening...
                </>
              ) : (
                'Open Billing Portal'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Available Plans</CardTitle>
          <CardDescription>Compare features and upgrade your plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {Object.entries(PLANS).map(([key, plan]) => (
              <div
                key={key}
                className={`relative rounded-lg border p-6 transition-all ${
                  key === currentPlan
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                {key === currentPlan && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="default" className="text-xs">
                      Current Plan
                    </Badge>
                  </div>
                )}
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">{plan.name}</h3>
                    <p className="text-sm text-muted-foreground">{plan.description}</p>
                  </div>
                  <div className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <Check className="h-4 w-4 text-green-500 shrink-0" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                  {key !== currentPlan && plan.monthlyPriceId && (
                    <Button
                      asChild
                      variant={key === 'pro' ? 'default' : 'outline'}
                      className="w-full"
                    >
                      <a href={`/api/checkout?priceId=${plan.monthlyPriceId}`}>Upgrade to {plan.name}</a>
                    </Button>
                  )}
                  {key === currentPlan && (
                    <Button variant="outline" className="w-full" disabled>
                      Current Plan
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}