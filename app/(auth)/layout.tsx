import type { ReactNode } from 'react';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="bg-background min-h-screen">
      <main className="flex min-h-screen items-center justify-center px-4 py-12">{children}</main>
    </div>
  );
}
