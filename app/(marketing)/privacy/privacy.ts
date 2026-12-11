import type { LegalPageData } from '@/types/legal';

/**
 * Placeholder legal content. Replace this data with your own policy before
 * launching. The page component already renders every section.
 */
export const privacyPageData: LegalPageData = {
  title: 'Privacy Policy',
  updatedAt: '2026-12-11',
  intro:
    'This is placeholder content. Replace it with a policy reviewed for your jurisdiction and business before launch.',
  sections: [
    {
      title: 'Information we collect',
      paragraphs: [
        'Describe the account data, payment data, usage data, and cookies your product collects.',
      ],
      list: [
        'Account information such as name and email address.',
        'Billing information processed by Stripe.',
        'Product usage and diagnostic events.',
      ],
    },
    {
      title: 'How we use information',
      paragraphs: [
        'Explain the purposes for processing data, including providing the service, billing, support, security, and analytics.',
      ],
    },
    {
      title: 'Data sharing',
      paragraphs: [
        'List the processors and service providers you use, such as Supabase, Stripe, and your hosting provider.',
      ],
    },
    {
      title: 'Your rights',
      paragraphs: [
        'Describe how users can access, correct, export, or delete their data, and how to contact you.',
      ],
    },
  ],
};
