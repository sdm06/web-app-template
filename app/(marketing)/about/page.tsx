import type { Metadata } from 'next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { aboutPageData } from './about';

export const metadata: Metadata = {
  title: 'About',
  description: aboutPageData.intro,
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 lg:px-8 lg:py-24">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          {aboutPageData.title} <span className="text-primary">{aboutPageData.titleHighlight}</span>
        </h1>
        <p className="text-muted-foreground mt-6 text-lg">{aboutPageData.intro}</p>
      </header>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {aboutPageData.values.map((value) => (
          <Card key={value.title}>
            <CardHeader>
              <CardTitle className="text-lg">{value.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">{value.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="text-2xl font-bold tracking-tight">Built with</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {aboutPageData.stack.map((item) => (
            <li key={item} className="bg-muted rounded-full px-3 py-1 text-sm">
              {item}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
