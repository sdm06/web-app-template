import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { LegalPageData } from '@/types/legal';

export function LegalPage({ data }: { data: LegalPageData }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 lg:px-8 lg:py-24">
      <header>
        <h1 className="text-4xl font-bold tracking-tight">{data.title}</h1>
        <p className="text-muted-foreground mt-2 text-sm">Last updated: {data.updatedAt}</p>
        <p className="text-muted-foreground mt-6 text-lg">{data.intro}</p>
      </header>

      <div className="mt-12 space-y-6">
        {data.sections.map((section) => (
          <Card key={section.title}>
            <CardHeader>
              <CardTitle className="text-lg">{section.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-muted-foreground text-sm">
                  {paragraph}
                </p>
              ))}
              {section.list ? (
                <ul className="text-muted-foreground space-y-1 text-sm">
                  {section.list.map((item) => (
                    <li key={item}>· {item}</li>
                  ))}
                </ul>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
