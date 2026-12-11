import { AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function AuthCodeErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardContent className="space-y-4 pt-6 text-center">
          <div className="bg-destructive/10 mx-auto flex size-12 items-center justify-center rounded-full">
            <AlertCircle className="text-destructive size-6" />
          </div>
          <h1 className="text-2xl font-bold">Could not sign you in</h1>
          <p className="text-muted-foreground text-sm">
            The sign-in link is invalid or has expired. Request a new link and try again.
          </p>
          <div className="space-y-2">
            <Button asChild className="w-full">
              <Link href="/login">Back to sign in</Link>
            </Button>
            <Button asChild variant="outline" className="w-full">
              <Link href="/forgot-password">Request a new link</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
