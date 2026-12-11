import type { Metadata } from 'next';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { changelogPageData } from './changelog';

export const metadata: Metadata = {
  title: 'Changelog',
  description: changelogPageData.description,
};

export default function ChangelogPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 lg:px-8 lg:py-24">
      <header>
        <h1 className="text-4xl font-bold tracking-tight">{changelogPageData.title}</h1>
        <p className="text-muted-foreground mt-4 text-lg">{changelogPageData.description}</p>
      </header>

      <div className="mt-12 space-y-8">
        {changelogPageData.entries.map((entry) => (
          <Card key={entry.version}>
            <CardHeader>
              <div className="flex flex-wrap items-center gap-3">
                <CardTitle>{entry.title}</CardTitle>
                <Badge variant="secondary">v{entry.version}</Badge>
                <span className="text-muted-foreground text-sm">{entry.date}</span>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {entry.changes.map((change) => (
                  <li key={change}>· {change}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
