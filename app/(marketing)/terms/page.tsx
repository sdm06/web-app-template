import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/legal-page';
import { termsPageData } from './terms';

export const metadata: Metadata = { title: termsPageData.title };

export default function TermsPage() {
  return <LegalPage data={termsPageData} />;
}
