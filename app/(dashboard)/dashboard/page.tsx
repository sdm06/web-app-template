import { Activity, ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { SubmitButton } from '@/components/forms/submit-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { signOut } from '@/lib/auth/actions';
import { getCurrentUser } from '@/lib/auth/server';
import { cn } from '@/lib/utils';
import { dashboardPageData } from './dashboard';

interface DashboardPageProps {
  searchParams: Promise<{ checkout?: string; plan?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const [user, params] = await Promise.all([getCurrentUser(), searchParams]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.fullName || user?.email.split('@')[0] || 'there'}!
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/billing">View billing</Link>
        </Button>
      </div>

      {params.checkout === 'demo' ? (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 text-sm">
          Checkout is simulated in demo mode
          {params.plan ? ` for the ${params.plan} plan` : ''}. Set
          <code className="mx-1 rounded bg-background/60 px-1">NEXT_PUBLIC_DEMO_MODE=false</code>
          and configure Stripe to enable real payments.
        </div>
      ) : null}

      {params.checkout === 'success' ? (
        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-4 text-sm">
          Checkout completed. Your subscription will appear here once the Stripe webhook is
          processed.
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {dashboardPageData.stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.name}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
                <div
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full',
                    stat.background,
                  )}
                >
                  <Icon className={cn('size-4', stat.color)} />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-muted-foreground flex items-center gap-1 text-xs">
                  <ArrowUpRight className="size-3" /> {stat.change} from last month
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
            <CardDescription>Latest events in your application</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardPageData.activity.map((item) => (
                <div
                  key={`${item.action}-${item.user}`}
                  className="flex items-center justify-between border-b py-2 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 flex size-8 items-center justify-center rounded-full">
                      <Activity className="text-primary size-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{item.action}</p>
                      <p className="text-muted-foreground text-xs">
                        {item.user} · {item.plan}
                      </p>
                    </div>
                  </div>
                  <span className="text-muted-foreground text-xs">{item.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboardPageData.quickActions.map((action) => (
              <Button key={action.href} asChild variant="outline" className="w-full justify-start">
                <Link href={action.href}>{action.label}</Link>
              </Button>
            ))}
            <form action={signOut}>
              <SubmitButton
                variant="outline"
                className="w-full justify-start"
                pendingLabel="Signing out..."
              >
                Sign out
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
