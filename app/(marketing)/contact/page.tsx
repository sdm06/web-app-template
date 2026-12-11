import { Mail } from 'lucide-react';
import type { Metadata } from 'next';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { contactPageData } from './contact';

export const metadata: Metadata = {
  title: 'Contact',
  description: contactPageData.description,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 lg:px-8 lg:py-24">
      <header className="text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{contactPageData.title}</h1>
        <p className="text-muted-foreground mx-auto mt-6 max-w-xl text-lg">
          {contactPageData.description}
        </p>
      </header>

      <Card className="mt-12">
        <CardContent className="space-y-6 pt-6">
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 flex size-12 items-center justify-center rounded-lg">
              <Mail className="text-primary size-6" />
            </div>
            <div>
              <p className="font-medium">Email</p>
              <a
                href={`mailto:${contactPageData.email}`}
                className="text-primary text-sm hover:underline"
              >
                {contactPageData.email}
              </a>
            </div>
          </div>

          <p className="text-muted-foreground text-sm">{contactPageData.responseTime}</p>

          <div>
            <h2 className="font-semibold">Common topics</h2>
            <ul className="text-muted-foreground mt-2 space-y-1 text-sm">
              {contactPageData.topics.map((topic) => (
                <li key={topic}>· {topic}</li>
              ))}
            </ul>
          </div>

          <Button asChild className="w-full">
            <a href={`mailto:${contactPageData.email}`}>Send an email</a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
