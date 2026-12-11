export interface PricingHero {
  title: string;
  titleHighlight: string;
  description: string;
}

export interface PricingFaq {
  question: string;
  answer: string;
}

export interface PricingPageData {
  hero: PricingHero;
  faq: readonly PricingFaq[];
  contact: {
    title: string;
    description: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
  };
}

export const pricingPageData: PricingPageData = {
  hero: {
    title: 'Simple, transparent',
    titleHighlight: 'pricing',
    description:
      'Choose the plan that fits your team. Every paid plan starts with a 14-day free trial and can be cancelled at any time.',
  },
  faq: [
    {
      question: 'Can I change plans later?',
      answer:
        'Yes. Upgrades take effect immediately, while downgrades take effect at the end of the current billing period.',
    },
    {
      question: 'What payment methods do you accept?',
      answer: 'All major credit and debit cards are supported through Stripe Checkout.',
    },
    {
      question: 'Is there a free trial?',
      answer: 'Paid plans include a 14-day free trial. Add a payment method to start the trial.',
    },
    {
      question: 'Can I cancel my subscription?',
      answer:
        'Yes. Cancel any time from the billing portal. You keep access until the end of the period you already paid for.',
    },
    {
      question: 'What happens when my trial ends?',
      answer:
        'Your card is charged for the selected plan. If you cancel before the trial ends, you are not charged.',
    },
    {
      question: 'Do you offer custom plans?',
      answer:
        'Contact us for custom volume pricing, procurement requirements, or on-premise deployment.',
    },
  ],
  contact: {
    title: 'Still have questions?',
    description:
      'Talk to us about custom pricing, enterprise requirements, or a guided walkthrough of the template.',
    primaryCta: { label: 'Contact sales', href: '/contact' },
    secondaryCta: { label: 'Read documentation', href: '/docs' },
  },
};
