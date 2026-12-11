/**
 * Central site configuration. Keep this free of secrets: it is imported by
 * both server and client components.
 */
export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? 'SaaS Boilerplate',
  description:
    'Production-ready SaaS boilerplate with Next.js 16, Supabase, Stripe, and shadcn/ui.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  githubUrl: process.env.NEXT_PUBLIC_GITHUB_URL ?? 'https://github.com',
  twitterUrl: 'https://twitter.com',
  discordUrl: 'https://discord.com',
  supportEmail: 'support@example.com',
} as const;

export interface NavItem {
  name: string;
  href: string;
}

export const marketingNavigation: readonly NavItem[] = [
  { name: 'Features', href: '/#features' },
  { name: 'Pricing', href: '/pricing' },
  { name: 'Docs', href: '/docs' },
] as const;

export interface FooterSection {
  title: string;
  items: readonly NavItem[];
}

export const footerSections: readonly FooterSection[] = [
  {
    title: 'Product',
    items: [
      { name: 'Features', href: '/#features' },
      { name: 'Pricing', href: '/pricing' },
      { name: 'Documentation', href: '/docs' },
      { name: 'Changelog', href: '/changelog' },
    ],
  },
  {
    title: 'Company',
    items: [
      { name: 'About', href: '/about' },
      { name: 'Contact', href: '/contact' },
    ],
  },
  {
    title: 'Legal',
    items: [
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookie-policy' },
    ],
  },
] as const;

export const socialLinks: readonly NavItem[] = [
  { name: 'Twitter', href: siteConfig.twitterUrl },
  { name: 'GitHub', href: siteConfig.githubUrl },
  { name: 'Discord', href: siteConfig.discordUrl },
] as const;
