export interface AboutValue {
  title: string;
  description: string;
}

export interface AboutPageData {
  title: string;
  titleHighlight: string;
  intro: string;
  values: readonly AboutValue[];
  stack: readonly string[];
}

export const aboutPageData: AboutPageData = {
  title: 'A foundation for',
  titleHighlight: 'shipping',
  intro:
    'This template exists to remove the repetitive setup work between an idea and a production SaaS. It is intentionally small, typed, and easy to replace.',
  values: [
    {
      title: 'Explicit over clever',
      description:
        'Small modules, typed interfaces, and page-local data files make every screen easy to change.',
    },
    {
      title: 'Secure by default',
      description:
        'Service keys stay on the server, RLS is enabled on every table, and CI scans for credentials.',
    },
    {
      title: 'Testable without secrets',
      description:
        'Demo mode lets CI and new contributors exercise every route without a Supabase or Stripe account.',
    },
  ],
  stack: [
    'Next.js 16',
    'React 19',
    'TypeScript',
    'Tailwind CSS v4',
    'shadcn/ui',
    'Supabase',
    'Stripe',
    'Biome',
    'Vitest',
    'Playwright',
  ],
};
