export interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  changes: readonly string[];
}

export interface ChangelogPageData {
  title: string;
  description: string;
  entries: readonly ChangelogEntry[];
}

export const changelogPageData: ChangelogPageData = {
  title: 'Changelog',
  description: 'Notable changes to the template.',
  entries: [
    {
      version: '1.1.0',
      date: '2026-12-11',
      title: 'Template hardening',
      changes: [
        'Migrated to Next.js 16 proxy conventions.',
        'Added explicit demo mode with typed mock data.',
        'Replaced ESLint and Prettier with Biome.',
        'Fixed Stripe checkout, billing portal, webhook, and RLS gaps.',
        'Added secret scanning, validation-only CI, and complete docs.',
      ],
    },
    {
      version: '1.0.0',
      date: '2026-01-01',
      title: 'Initial release',
      changes: ['Next.js App Router, Supabase auth, Stripe subscriptions, shadcn/ui.'],
    },
  ],
};
