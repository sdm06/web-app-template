export interface DocsStep {
  title: string;
  body: string;
  code?: string;
}

export interface DocsSection {
  id: string;
  title: string;
  description: string;
  steps: readonly DocsStep[];
}

export interface DocsPageData {
  title: string;
  description: string;
  sections: readonly DocsSection[];
}

export const docsPageData: DocsPageData = {
  title: 'Documentation',
  description:
    'Everything you need to run, configure, and extend the template. Start in demo mode, then connect your own services.',
  sections: [
    {
      id: 'quick-start',
      title: 'Quick start',
      description: 'Run the app locally with no backend configuration.',
      steps: [
        {
          title: 'Install dependencies',
          body: 'The template uses npm and Node 22 or newer.',
          code: 'npm install\ncp .env.example .env.local\nnpm run dev',
        },
        {
          title: 'Preview in demo mode',
          body: 'Demo mode is enabled in .env.example. It skips Supabase and Stripe and renders typed mock data for every page.',
        },
      ],
    },
    {
      id: 'environment',
      title: 'Environment variables',
      description: 'Only .env.example belongs in git. Never commit real credentials.',
      steps: [
        {
          title: 'Supabase',
          body: 'Add the project URL, publishable key, and service role key. The service role key is only used in webhooks and account deletion.',
          code: 'NEXT_PUBLIC_SUPABASE_URL=\nNEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=\nSUPABASE_SERVICE_ROLE_KEY=',
        },
        {
          title: 'Stripe',
          body: 'Create monthly and yearly prices for each paid plan and add their IDs. Forward webhooks locally with the Stripe CLI.',
          code: 'STRIPE_SECRET_KEY=\nSTRIPE_WEBHOOK_SECRET=\nSTRIPE_PRICE_PRO_MONTHLY=\nSTRIPE_PRICE_PRO_YEARLY=',
        },
        {
          title: 'Disable demo mode',
          body: 'Set NEXT_PUBLIC_DEMO_MODE=false once Supabase and Stripe are configured.',
        },
      ],
    },
    {
      id: 'data',
      title: 'Typed page data',
      description: 'Marketing and dashboard content lives in page-local data files.',
      steps: [
        {
          title: 'One data file per page',
          body: 'Each page imports an exported object with an explicit interface, then passes that data to presentational components. Swap the data without touching JSX.',
          code: "import { homePageData } from './homepage';\n\n<HeroSection content={homePageData.hero} />",
        },
      ],
    },
    {
      id: 'database',
      title: 'Database',
      description: 'Apply migrations and regenerate types after every schema change.',
      steps: [
        {
          title: 'Push the schema',
          body: 'The initial migration creates profiles, Stripe tables, RLS policies, triggers, and the avatars bucket.',
          code: 'npx supabase db push\nnpm run db:types',
        },
        {
          title: 'Keep generated types untouched',
          body: 'types/database.ts is generated. Do not edit it by hand.',
        },
      ],
    },
    {
      id: 'deployment',
      title: 'Deployment',
      description: 'CI validates every push. Deploy with Vercel Git integration or your own host.',
      steps: [
        {
          title: 'Set production variables',
          body: 'Configure Supabase and Stripe env vars in your host. Set NEXT_PUBLIC_SITE_URL to the production domain and NEXT_PUBLIC_DEMO_MODE=false.',
        },
        {
          title: 'Configure the webhook',
          body: 'Point Stripe to /api/stripe/webhook and subscribe to customer, subscription, invoice, product, price, and checkout events.',
        },
      ],
    },
  ],
};
