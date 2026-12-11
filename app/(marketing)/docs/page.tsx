import type { Metadata } from 'next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { docsPageData } from './docs';

export const metadata: Metadata = {
  title: 'Documentation',
  description: docsPageData.description,
};

export default function DocsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 lg:px-8 lg:py-24">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight">{docsPageData.title}</h1>
        <p className="text-muted-foreground mt-4 text-lg">{docsPageData.description}</p>
      </header>

      <div className="space-y-8">
        {docsPageData.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <Card>
              <CardHeader>
                <CardTitle>{section.title}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {section.steps.map((step) => (
                  <div key={step.title} className="space-y-2">
                    <h3 className="font-semibold">{step.title}</h3>
                    <p className="text-muted-foreground text-sm">{step.body}</p>
                    {step.code ? (
                      <pre className="bg-muted overflow-x-auto rounded-lg p-4 text-sm">
                        <code>{step.code}</code>
                      </pre>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        ))}
      </div>
    </div>
  );
}
