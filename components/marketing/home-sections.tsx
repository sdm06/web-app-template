import { ArrowRight, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import type {
  CtaContent,
  FeatureItem,
  HeroContent,
  StatItem,
  TechItem,
} from '@/app/(marketing)/homepage';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function HomeHero({ content }: { content: HeroContent }) {
  return (
    <section className="relative overflow-hidden py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="bg-primary/10 text-primary mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium">
            <span className="relative flex size-2">
              <span className="bg-primary absolute inline-flex size-full animate-ping rounded-full opacity-75" />
              <span className="bg-primary relative inline-flex size-2 rounded-full" />
            </span>
            {content.badge}
          </div>
          <h1 className="text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            {content.title} <span className="text-primary">{content.titleHighlight}</span> with a
            production-ready boilerplate
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg">
            {content.description}
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link href={content.primaryCta.href}>
                {content.primaryCta.label} <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="w-full sm:w-auto" asChild>
              <Link href={content.secondaryCta.href}>{content.secondaryCta.label}</Link>
            </Button>
          </div>
          <div className="text-muted-foreground mt-10 flex flex-wrap items-center justify-center gap-4 text-sm sm:gap-8">
            {content.bullets.map((bullet) => (
              <div key={bullet} className="flex items-center gap-2">
                <CheckCircle className="size-4 text-green-500" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeStats({ stats }: { stats: readonly StatItem[] }) {
  return (
    <section className="border-y py-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="text-center">
              <dt className="text-4xl font-bold tracking-tight">{stat.value}</dt>
              <dd className="text-muted-foreground mt-1 text-sm">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function HomeFeatures({ features }: { features: readonly FeatureItem[] }) {
  return (
    <section id="features" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to <span className="text-primary">launch your SaaS</span>
          </h2>
          <p className="text-muted-foreground mt-4 text-lg">
            Pre-built features that save you weeks of setup work.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.name}
                className="border-border/50 hover:border-primary/50 transition-colors"
              >
                <CardHeader>
                  <div className="bg-primary/10 mb-4 flex size-12 items-center justify-center rounded-lg">
                    <Icon className="text-primary size-6" />
                  </div>
                  <CardTitle>{feature.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function HomeTechStack({ techStack }: { techStack: readonly TechItem[] }) {
  return (
    <section className="bg-muted/50 py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Built with the <span className="text-primary">best tools</span>
          </h2>
          <p className="text-muted-foreground mt-4 text-lg">
            Modern, battle-tested technologies that scale with your business.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-5">
          {techStack.map((tech) => (
            <Card key={tech.name} className="text-center">
              <CardContent className="pt-6">
                <h3 className="font-semibold">{tech.name}</h3>
                <p className="text-muted-foreground mt-1 text-sm">{tech.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeCta({ content }: { content: CtaContent }) {
  return (
    <section className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="pt-12 pb-12 text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{content.title}</h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg opacity-90">{content.description}</p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto" asChild>
                <Link href={content.primaryCta.href}>
                  {content.primaryCta.label} <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full bg-transparent sm:w-auto"
                asChild
              >
                <Link href={content.secondaryCta.href}>{content.secondaryCta.label}</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
