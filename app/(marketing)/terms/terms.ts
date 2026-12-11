import type { LegalPageData } from '@/types/legal';

/**
 * Placeholder legal content. Replace this data with your own terms before
 * launching.
 */
export const termsPageData: LegalPageData = {
  title: 'Terms of Service',
  updatedAt: '2026-12-11',
  intro:
    'This is placeholder content. Replace it with terms reviewed for your jurisdiction and business before launch.',
  sections: [
    {
      title: 'Using the service',
      paragraphs: [
        'Describe acceptable use, account responsibilities, and any restrictions that apply to your product.',
      ],
    },
    {
      title: 'Subscriptions and billing',
      paragraphs: [
        'Explain trial periods, renewal, taxes, refunds, and how users can cancel through the billing portal.',
      ],
    },
    {
      title: 'Availability and support',
      paragraphs: [
        'Set expectations for uptime, maintenance windows, and the support channel you offer.',
      ],
    },
    {
      title: 'Termination',
      paragraphs: [
        'Describe how either party can terminate the agreement and what happens to data after termination.',
      ],
    },
    {
      title: 'Limitation of liability',
      paragraphs: [
        'Add the warranty disclaimers and liability limits appropriate for your business.',
      ],
    },
  ],
};
