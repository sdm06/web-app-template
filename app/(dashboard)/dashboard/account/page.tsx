import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountForms } from '@/components/dashboard/account-forms';
import { getCurrentUser } from '@/lib/auth/server';
import { isDemoMode } from '@/lib/demo';
import { accountPageData } from './account';

export const metadata: Metadata = {
  title: 'Account',
};

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/login?redirectedFrom=%2Fdashboard%2Faccount');
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{accountPageData.title}</h1>
        <p className="text-muted-foreground">{accountPageData.description}</p>
      </div>

      {isDemoMode ? (
        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-4 text-sm">
          {accountPageData.demoNotice}
        </div>
      ) : null}

      <AccountForms user={user} />
    </div>
  );
}
