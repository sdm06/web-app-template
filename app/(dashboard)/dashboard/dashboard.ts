import type { LucideIcon } from 'lucide-react';
import { Activity, DollarSign, TrendingUp, Users } from 'lucide-react';

export interface StatCard {
  name: string;
  value: string;
  change: string;
  icon: LucideIcon;
  color: string;
  background: string;
}

export interface ActivityItem {
  action: string;
  user: string;
  plan: string;
  time: string;
}

export interface QuickAction {
  label: string;
  href: string;
}

export interface DashboardPageData {
  stats: readonly StatCard[];
  activity: readonly ActivityItem[];
  quickActions: readonly QuickAction[];
}

export const dashboardPageData: DashboardPageData = {
  stats: [
    {
      name: 'Total Users',
      value: '2,543',
      change: '+12%',
      icon: Users,
      color: 'text-blue-500',
      background: 'bg-blue-500/10',
    },
    {
      name: 'Revenue',
      value: '$48,352',
      change: '+8%',
      icon: DollarSign,
      color: 'text-green-500',
      background: 'bg-green-500/10',
    },
    {
      name: 'Active Subscriptions',
      value: '1,234',
      change: '+5%',
      icon: Activity,
      color: 'text-purple-500',
      background: 'bg-purple-500/10',
    },
    {
      name: 'Conversion Rate',
      value: '3.2%',
      change: '+0.2%',
      icon: TrendingUp,
      color: 'text-orange-500',
      background: 'bg-orange-500/10',
    },
  ],
  activity: [
    { action: 'New subscription', user: 'John Doe', plan: 'Pro Monthly', time: '2 min ago' },
    { action: 'Payment received', user: 'Jane Smith', plan: 'Enterprise', time: '15 min ago' },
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
  ],
  quickActions: [
    { label: 'Manage Subscription', href: '/dashboard/billing' },
    { label: 'Update Profile', href: '/dashboard/account' },
  ],
};
