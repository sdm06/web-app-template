'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { ArrowUpRight, Users, DollarSign, Activity, TrendingUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import Link from 'next/link';

const stats = [
  {
    name: 'Total Users',
    value: '2,543',
    change: '+12%',
    icon: Users,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    name: 'Revenue',
    value: '$48,352',
    change: '+8%',
    icon: DollarSign,
    color: 'text-green-500',
    bg: 'bg-green-500/10',
  },
  {
    name: 'Active Subscriptions',
    value: '1,234',
    change: '+5%',
    icon: Activity,
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
  },
  {
    name: 'Conversion Rate',
    value: '3.2%',
    change: '+0.2%',
    icon: TrendingUp,
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User'}!
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/billing">View Billing</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.name}</CardTitle>
              <div className={cn('h-4 w-4 rounded-full', stat.bg)}>
                <stat.icon className={cn('h-4 w-4', stat.color)} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-muted-foreground text-xs">
                <ArrowUpRight className="inline h-3 w-3" /> {stat.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest events in your application</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                {
                  action: 'New subscription',
                  user: 'John Doe',
                  plan: 'Pro Monthly',
                  time: '2 min ago',
                },
                {
                  action: 'Payment received',
                  user: 'Jane Smith',
                  plan: 'Enterprise',
                  time: '15 min ago',
                },
                {
                  action: 'New user registered',
                  user: 'Bob Wilson',
                  plan: 'Free',
                  time: '1 hour ago',
                },
                {
                  action: 'Subscription renewed',
                  user: 'Alice Brown',
                  plan: 'Pro Yearly',
                  time: '3 hours ago',
                },
              ].map((activity, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between border-b py-2 last:border-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-full">
                      <Activity className="text-primary h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-muted-foreground text-xs">
                        {activity.user} • {activity.plan}
                      </p>
                    </div>
                  </div>
                  <span className="text-muted-foreground text-xs">{activity.time}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and shortcuts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/dashboard/billing">Manage Subscription</Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/dashboard/account">Update Profile</Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link href="/api/auth/signout">Sign Out</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
