# SaaS Boilerplate

Production-ready SaaS boilerplate with Next.js 15, Supabase, Stripe, and shadcn/ui.

## Features

- 🔐 **Authentication** - Supabase Auth with email/password, OAuth (GitHub, Google), magic links
- 💳 **Payments** - Stripe subscriptions, Checkout, Billing Portal, webhooks
- 🗄️ **Database** - PostgreSQL with Row Level Security, realtime, type-safe queries
- 🎨 **UI Components** - Beautiful, accessible components with shadcn/ui + Tailwind CSS
- 🌓 **Dark Mode** - System-aware with manual toggle
- 📱 **Responsive** - Mobile-first design
- 🔒 **Security** - CSP headers, rate limiting, dependency scanning
- ✅ **Testing** - Vitest (unit) + Playwright (E2E)
- 🚀 **CI/CD** - GitHub Actions with Vercel deployment
- 🤖 **AI Ready** - AGENTS.md for AI agent instructions

## Tech Stack

- **Framework**: Next.js 15 (App Router, React 19, Turbopack)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 + shadcn/ui
- **Auth**: Supabase Auth (SSR via `@supabase/ssr`)
- **Database**: Supabase (PostgreSQL)
- **Payments**: Stripe
- **Forms**: React Hook Form + Zod
- **State**: React Context + Server Components
- **Deployment**: Vercel + Supabase CLI
- **Testing**: Vitest + Playwright
- **Linting**: ESLint + Prettier + Biome

## Quick Start

### Prerequisites

- Node.js 20+
- npm 10+
- Supabase account
- Stripe account

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd saas-boilerplate

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Fill in your environment variables in .env.local
```

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Yes |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key | Yes |
| `STRIPE_SECRET_KEY` | Stripe secret key | Yes |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret | Yes |
| `STRIPE_PRICE_PRO_MONTHLY` | Stripe Pro monthly price ID | Yes |
| `STRIPE_PRICE_PRO_YEARLY` | Stripe Pro yearly price ID | Yes |
| `NEXT_PUBLIC_SITE_URL` | Your site URL | Yes |

### Database Setup

```bash
# Start Supabase locally (optional)
supabase start

# Push schema to Supabase
supabase db push

# Generate TypeScript types
npm run db:types
```

### Development

```bash
# Start development server
npm run dev

# Run tests
npm run test

# Run E2E tests
npm run test:e2e

# Lint and typecheck
npm run lint
npm run typecheck
```

### Stripe Webhook Setup (Local)

```bash
# Install Stripe CLI
# macOS: brew install stripe/stripe-cli/stripe
# Linux: Download from https://github.com/stripe/stripe-cli/releases

# Login to Stripe
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/stripe/webhook

# Copy the webhook signing secret to .env.local
STRIPE_WEBHOOK_SECRET=whsec_...
```

## Project Structure

```
├── app/
│   ├── (auth)/           # Auth pages (login, signup, etc.)
│   ├── (dashboard)/      # Protected dashboard pages
│   ├── (marketing)/      # Public marketing pages
│   ├── api/              # API routes
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── providers.tsx     # Context providers
├── components/
│   ├── ui/               # shadcn/ui primitives
│   ├── dashboard/        # Dashboard-specific components
│   ├── marketing/        # Marketing components
│   └── auth/             # Auth components
├── lib/
│   ├── supabase/         # Supabase clients (3 patterns)
│   ├── stripe/           # Stripe config & actions
│   ├── utils.ts          # Utility functions
│   └── validations.ts    # Zod schemas
├── hooks/                # Custom React hooks
├── types/                # TypeScript types
├── middleware.ts         # Auth middleware
├── supabase/             # Supabase config & schema
└── .github/workflows/    # CI/CD
```

## Key Patterns

### Three Supabase Clients

```typescript
// lib/supabase/client.ts - Browser only
import { createBrowserClient } from '@supabase/ssr'
export function createClient() { ... }

// lib/supabase/server.ts - Server Components, Actions, Route Handlers
import { createServerClient } from '@supabase/ssr'
export async function createClient() { ... }

// lib/supabase/service.ts - Webhooks ONLY (bypasses RLS)
import { createClient } from '@supabase/supabase-js'
export function createServiceClient() { ... }
```

### Middleware Session Refresh

```typescript
// middleware.ts - MUST call getUser() to refresh tokens
const { data: { user } } = await supabase.auth.getUser()
```

### Server Actions for Mutations

```typescript
// lib/stripe/actions.ts
'use server'
export async function createCheckoutSession(priceId: string) { ... }
export async function createPortalSession() { ... }
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Supabase Production

1. Create production Supabase project
2. Run migrations: `supabase db push --linked`
3. Configure auth providers
4. Set up storage bucket for avatars

### Stripe Production

1. Create products/prices in Stripe Dashboard
2. Update price IDs in environment variables
3. Configure webhook endpoint: `https://your-domain.com/api/stripe/webhook`
4. Add webhook events: `customer.subscription.*`, `invoice.payment_failed`, `checkout.session.completed`

## Scripts

```bash
npm run dev              # Start dev server with Turbopack
npm run build            # Production build
npm run start            # Start production server
npm run lint             # Run ESLint
npm run lint:fix         # Fix ESLint errors
npm run typecheck        # TypeScript type checking
npm run test             # Run unit tests
npm run test:watch       # Watch mode for tests
npm run test:coverage    # Test coverage report
npm run test:e2e         # Run E2E tests
npm run test:e2e:ui      # Playwright UI mode
npm run format           # Format with Prettier
npm run format:check     # Check formatting
npm run db:push          # Push schema to Supabase
npm run db:reset         # Reset local database
npm run db:types         # Generate TypeScript types
npm run security:audit   # Run npm audit
npm run security:deps    # Run audit-ci
```

## Adding New Features

1. Create database migration if needed
2. Run `npm run db:types` to update types
3. Add Server Components for data fetching
4. Add Client Components for interactivity
5. Add Server Actions for mutations
6. Add tests
7. Update documentation

## Adding shadcn/ui Components

```bash
npx shadcn@latest add <component-name>
# Edit components/ui/<component-name>.tsx as needed
```

## Updating Stripe Prices

1. Create prices in Stripe Dashboard
2. Update environment variables
3. Deploy - webhook syncs automatically

## Security

- All API routes verify authentication
- Webhook signatures verified
- RLS policies on all tables
- Service role key only in webhooks
- No secrets in client code
- CSP headers configured
- Rate limiting on auth endpoints
- Dependency scanning in CI

## License

MIT License - feel free to use this for your own projects!