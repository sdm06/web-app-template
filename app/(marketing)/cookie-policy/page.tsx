import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/legal-page';
import { cookiePolicyPageData } from './cookie-policy';

export const metadata: Metadata = { title: cookiePolicyPageData.title };

export default function CookiePolicyPage() {
  return <LegalPage data={cookiePolicyPageData} />;
}
