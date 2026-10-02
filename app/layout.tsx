import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-sans',
})

export const metadata: Metadata = {
  title: {
    default: 'SaaS Boilerplate - Build your SaaS faster',
    template: '%s | SaaS Boilerplate',
  },
  description: 'Production-ready SaaS boilerplate with Next.js 15, Supabase, Stripe, and shadcn/ui',
  keywords: ['SaaS', 'Next.js', 'Supabase', 'Stripe', 'boilerplate', 'starter'],
  authors: [{ name: 'SaaS Boilerplate' }],
  creator: 'SaaS Boilerplate',
  publisher: 'SaaS Boilerplate',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://saas-boilerplate.com',
    siteName: 'SaaS Boilerplate',
    title: 'SaaS Boilerplate - Build your SaaS faster',
    description: 'Production-ready SaaS boilerplate with Next.js 15, Supabase, Stripe, and shadcn/ui',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'SaaS Boilerplate',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SaaS Boilerplate - Build your SaaS faster',
    description: 'Production-ready SaaS boilerplate with Next.js 15, Supabase, Stripe, and shadcn/ui',
    images: ['/og-image.png'],
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: 'white' },
    { media: '(prefers-color-scheme: dark)', color: '#0f172a' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}