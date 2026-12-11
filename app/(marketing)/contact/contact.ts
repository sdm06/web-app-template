export interface ContactPageData {
  title: string;
  description: string;
  email: string;
  responseTime: string;
  topics: readonly string[];
}

export const contactPageData: ContactPageData = {
  title: 'Contact us',
  description:
    'Questions about the template, enterprise pricing, or a custom integration? Send us a note and we will get back to you.',
  email: 'support@example.com',
  responseTime: 'We usually reply within one business day.',
  topics: [
    'Enterprise pricing and procurement',
    'Custom integrations or on-premise deployment',
    'Security and compliance questions',
    'Bug reports and feature requests',
  ],
};
