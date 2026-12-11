import { Database, Globe, Layers, type LucideIcon, Shield, Terminal, Zap } from 'lucide-react';

export interface HeroContent {
  badge: string;
  title: string;
  titleHighlight: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  bullets: readonly string[];
}

export interface StatItem {
  value: string;
  label: string;
}

export interface FeatureItem {
  name: string;
  description: string;
  icon: LucideIcon;
}

export interface TechItem {
  name: string;
  description: string;
}

export interface CtaContent {
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
}

export interface HomePageData {
  hero: HeroContent;
  stats: readonly StatItem[];
  features: readonly FeatureItem[];
  techStack: readonly TechItem[];
  cta: CtaContent;
}

export const homePageData: HomePageData = {
  hero: {
    badge: 'Now with Next.js 16 & React 19',
    title: 'Build your SaaS',
    titleHighlight: 'faster',
    description:
      'A production-ready foundation with Next.js 16, Supabase, Stripe, and shadcn/ui. Authentication, payments, database, and accessible UI — already wired together.',
    primaryCta: { label: 'Start free trial', href: '/signup' },
    secondaryCta: { label: 'Read the docs', href: '/docs' },
    bullets: ['Demo mode included', 'Typed mock data', 'Biome + CI ready'],
  },
  stats: [
    { value: '20+', label: 'UI components' },
    { value: '3', label: 'Auth providers' },
    { value: '2', label: 'Billing intervals' },
    { value: '100%', label: 'TypeScript' },
  ],
  features: [
    {
      name: 'Authentication',
      description: 'Email/password, OAuth, password reset, and session refresh with Supabase SSR.',
      icon: Shield,
    },
    {
      name: 'Payments',
      description: 'Stripe Checkout, Billing Portal, subscriptions, and idempotent webhooks.',
      icon: Database,
    },
    {
      name: 'Database',
      description: 'PostgreSQL with Row Level Security, generated types, and safe server clients.',
      icon: Layers,
    },
    {
      name: 'UI Components',
      description: 'Accessible shadcn/ui primitives styled with Tailwind CSS v4.',
      icon: Zap,
    },
    {
      name: 'Type Safety',
      description: 'Strict TypeScript, Zod validation, and data files with explicit interfaces.',
      icon: Terminal,
    },
    {
      name: 'Deploy Ready',
      description: 'Validation-only CI, secret scanning, and environment-based configuration.',
      icon: Globe,
    },
  ],
  techStack: [
    { name: 'Next.js 16', description: 'App Router, Server Components, Proxy' },
    { name: 'Supabase', description: 'PostgreSQL, Auth, Realtime, Storage' },
    { name: 'Stripe', description: 'Subscriptions, Checkout, Billing Portal' },
    { name: 'shadcn/ui', description: 'Accessible, customizable components' },
    { name: 'Tailwind CSS', description: 'Utility-first styling and dark mode' },
  ],
  cta: {
    title: 'Ready to build your SaaS?',
    description:
      'Start from a clean, typed foundation. Preview every page in demo mode, then connect Supabase and Stripe when you are ready.',
    primaryCta: { label: 'Start free trial', href: '/signup' },
    secondaryCta: { label: 'Read the docs', href: '/docs' },
  },
};
