import Link from 'next/link';
import { PricingCards } from '@/components/marketing/pricing-cards';
import { Button } from '@/components/ui/button';
import { PLAN_KEYS, PLANS } from '@/lib/plans';
import { pricingPageData } from './pricing';

export default function PricingPage() {
  const plans = PLAN_KEYS.map((key) => PLANS[key]);

  return (
    <div className="flex flex-col">
      <section className="pt-20 pb-10 lg:pt-32">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {pricingPageData.hero.title}{' '}
            <span className="text-primary">{pricingPageData.hero.titleHighlight}</span>
          </h1>
          <p className="text-muted-foreground mx-auto mt-6 max-w-2xl text-lg">
            {pricingPageData.hero.description}
          </p>
        </div>
      </section>

      <section className="py-8 lg:py-12">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <PricingCards plans={plans} />
        </div>
      </section>

      <section className="bg-muted/50 py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Frequently asked <span className="text-primary">questions</span>
            </h2>
          </div>
          <dl className="mx-auto max-w-3xl space-y-6 text-left">
            {pricingPageData.faq.map((faq) => (
              <div key={faq.question} className="rounded-lg border p-6">
                <dt className="font-semibold">{faq.question}</dt>
                <dd className="text-muted-foreground mt-2">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="py-20 lg:py-32">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {pricingPageData.contact.title}
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-2xl text-lg">
            {pricingPageData.contact.description}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Button size="lg" asChild>
              <Link href={pricingPageData.contact.primaryCta.href}>
                {pricingPageData.contact.primaryCta.label}
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href={pricingPageData.contact.secondaryCta.href}>
                {pricingPageData.contact.secondaryCta.label}
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
