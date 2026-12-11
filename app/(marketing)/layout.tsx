import type { ReactNode } from 'react';
import { MarketingFooter, MarketingHeader } from '@/components/marketing/header';

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <MarketingHeader />
      <main className="flex-1">{children}</main>
      <MarketingFooter />
    </div>
  );
}
