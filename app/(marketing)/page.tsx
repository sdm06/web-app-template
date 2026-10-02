import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Chrome, ArrowRight, CheckCircle, Shield, Zap, Database, Users, Globe, Terminal, Layers } from 'lucide-react'

const features = [
  {
    name: 'Authentication',
    description: 'Complete auth system with email/password, OAuth, magic links, and MFA',
    icon: Shield,
  },
  {
    name: 'Payments',
    description: 'Stripe integration with subscriptions, checkout, portal, and webhooks',
    icon: Database,
  },
  {
    name: 'Database',
    description: 'PostgreSQL with Row Level Security, realtime, and type-safe queries',
    icon: Layers,
  },
  {
    name: 'UI Components',
    description: 'Beautiful, accessible components built with shadcn/ui and Tailwind CSS',
    icon: Zap,
  },
  {
    name: 'Type Safety',
    description: 'End-to-end TypeScript with generated types from Supabase schema',
    icon: Terminal,
  },
  {
    name: 'Deploy Ready',
    description: 'Optimized for Vercel with edge functions, ISR, and preview deployments',
    icon: Globe,
  },
]

const stats = [
  { value: '15+', label: 'Components' },
  { value: '3', label: 'Auth Providers' },
  { value: '2', label: 'Payment Plans' },
  { value: '100%', label: 'TypeScript' },
]

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
              </span>
              Now with Next.js 15 & React 19
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
              Build your SaaS <span className="text-primary">faster</span> with a production-ready boilerplate
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto">
              Next.js 15, Supabase, Stripe, and shadcn/ui. Authentication, payments, database,
              and beautiful UI components — all configured and ready to go.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="w-full sm:w-auto" asChild>
                  Start free trial <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/docs">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Read the docs
                </Button>
              </Link>
            </div>
            <div className="mt-10 flex items-center justify-center gap-8 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>No credit card required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>14-day free trial</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span>Cancel anytime</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <dt className="text-4xl font-bold tracking-tight">{stat.value}</dt>
                <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need to <span className="text-primary">launch your SaaS</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Pre-built features that save you months of development time
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.name} className="border-border/50 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>{feature.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 lg:py-32 bg-muted/50">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto max-w-2xl text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Built with the <span className="text-primary">best tools</span>
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Modern, battle-tested technologies that scale with your business
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-5">
            {[
              { name: 'Next.js 15', description: 'App Router, Server Components, Turbopack' },
              { name: 'Supabase', description: 'PostgreSQL, Auth, Realtime, Storage' },
              { name: 'Stripe', description: 'Subscriptions, Checkout, Billing Portal' },
              { name: 'shadcn/ui', description: 'Accessible, customizable components' },
              { name: 'Tailwind CSS', description: 'Utility-first styling, dark mode' },
            ].map((tech) => (
              <Card key={tech.name} className="text-center">
                <CardContent className="pt-6">
                  <h3 className="font-semibold">{tech.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{tech.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="pt-12 pb-12 text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to build your SaaS?
              </h2>
              <p className="mt-4 text-lg opacity-90 max-w-2xl mx-auto">
                Join hundreds of developers who ship faster with our production-ready boilerplate.
                Start your 14-day free trial today.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/signup">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
                    Start free trial <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/github">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent">
                    View on GitHub
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  )
}