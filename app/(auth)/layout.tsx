import type { ReactNode } from 'react'
import { Providers } from '@/app/providers'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Providers>
      <div className="min-h-screen bg-background">
        <main className="flex min-h-screen items-center justify-center px-4 py-12">{children}</main>
      </div>
    </Providers>
  )
}