import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/legal-page';
import { privacyPageData } from './privacy';

export const metadata: Metadata = { title: privacyPageData.title };

export default function PrivacyPage() {
  return <LegalPage data={privacyPageData} />;
}
