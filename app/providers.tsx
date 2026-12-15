'use client';

import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/hooks/use-auth';
import { StoreProvider } from '@/store/provider';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <StoreProvider>
        <AuthProvider>{children}</AuthProvider>
      </StoreProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          classNames: {
            toast: 'group',
            description: 'group-hover:opacity-100',
            actionButton: 'group-hover:bg-primary/90',
            cancelButton: 'group-hover:bg-muted',
          },
        }}
      />
    </ThemeProvider>
  );
}
