export interface BillingNotice {
  title: string;
  description: string;
}

export interface BillingPageData {
  title: string;
  description: string;
  demoNotice: BillingNotice;
  portalNotice: BillingNotice;
  planComparisonTitle: string;
  planComparisonDescription: string;
}

export const billingPageData: BillingPageData = {
  title: 'Billing',
  description: 'Manage your subscription, payment method, and plan.',
  demoNotice: {
    title: 'Demo mode',
    description:
      'Checkout and the billing portal are simulated because this clone is running without Stripe credentials. Set NEXT_PUBLIC_DEMO_MODE=false to enable real billing.',
  },
  portalNotice: {
    title: 'Billing portal',
    description:
      'Update your payment method, download invoices, or cancel the subscription from the Stripe Customer Portal.',
  },
  planComparisonTitle: 'Available plans',
  planComparisonDescription: 'Compare features and change your plan.',
};
