import type { LegalPageData } from '@/types/legal';

/**
 * Placeholder legal content. Replace this data with your own cookie policy
 * before launching.
 */
export const cookiePolicyPageData: LegalPageData = {
  title: 'Cookie Policy',
  updatedAt: '2026-12-11',
  intro:
    'This is placeholder content. Replace it with a cookie policy that matches the cookies and analytics your product actually uses.',
  sections: [
    {
      title: 'Essential cookies',
      paragraphs: [
        'List the cookies required for authentication, security, and core product functionality.',
      ],
    },
    {
      title: 'Analytics and marketing cookies',
      paragraphs: [
        'Describe any optional cookies you use, how users consent, and how they can withdraw consent.',
      ],
    },
    {
      title: 'Managing cookies',
      paragraphs: [
        'Explain how users can control cookies through your consent banner and their browser settings.',
      ],
    },
  ],
};
