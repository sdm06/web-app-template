# AGENTS.md - AI Agent Instructions for SaaS Boilerplate

This document provides instructions for AI agents working with this codebase. Follow these guidelines strictly.

## Project Overview

Production-ready SaaS boilerplate built with:
- **Next.js 15** (App Router, React 19, Turbopack)
- **Supabase** (PostgreSQL, Auth, Realtime, Storage)
- **Stripe** (Subscriptions, Checkout, Billing Portal, Webhooks)
- **shadcn/ui** + **Tailwind CSS** (Components, Styling)
- **TypeScript** (Strict mode)

## Critical Architecture Patterns

### Three Supabase Client Pattern (MANDATORY)

**NEVER deviate from this pattern.** Using the wrong client breaks auth, RLS, or webhooks.

```typescript
// lib/supabase/client.ts - Browser ONLY (Client Components)
import { createBrowserClient } from '@supabase/ssr'
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}

// lib/supabase/server.ts - Server Components, Actions, Route Handlers
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => 
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )
}

// lib/supabase/service.ts - Webhooks ONLY (bypasses RLS)
import { createClient } from '@supabase/supabase-js'
export function createServiceClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}
```

### Middleware Session Refresh (MANDATORY)

The middleware **MUST** call `supabase.auth.getUser()` on every request to refresh expired tokens. Removing this causes random logouts.

```typescript
// middleware.ts
const { data: { user } } = await supabase.auth.getUser() // DON'T REMOVE
```

### Auth Protection Rules

- **Server Components**: Use `supabase.auth.getUser()` (not `getSession()`)
- **Client Components**: Use `useAuth()` hook
- **Middleware**: Protects routes, redirects unauthenticated users
- **API Routes**: Use server client, verify user exists

## Stripe Integration Rules

### Webhook Handler (CRITICAL)

1. **Always verify signature** - Never process without verification
2. **Use service client** - Bypasses RLS for database writes
3. **Handle idempotency** - Stripe delivers events at least once
4. **Return 200 quickly** - Process async, respond immediately

```typescript
// app/api/stripe/webhook/route.ts
const event = stripe.webhooks.constructEvent(body, signature, webhookSecret)
// Handle events with service client
const supabase = createServiceClient()
```

### Checkout & Portal

- Use Server Actions for creating sessions
- Always include `supabase_user_id` in metadata
- Redirect to success/cancel URLs with session ID

## Database & RLS

### Row Level Security (RLS)

- **All tables must have RLS enabled**
- **Policies must be explicit** - No wildcard policies
- **Service role bypasses RLS** - Only for webhooks
- **Test policies** with different user roles

### Migrations

- Use Supabase CLI: `supabase db push` / `supabase db reset`
- Generate types: `npm run db:types`
- Never edit `types/database.ts` manually

## Component Guidelines

### shadcn/ui Components

- Components live in `components/ui/`
- **Own the code** - Modify directly, don't wrap
- Use `cn()` utility for class merging
- Follow existing patterns for new components

### Server vs Client Components

- **Default to Server Components** (RSC)
- Add `'use client'` only when needed:
  - Browser APIs (localStorage, window)
  - Interactivity (onClick, onChange)
  - Hooks (useState, useEffect)
  - Event listeners

### Forms

- Use **React Hook Form** + **Zod** for validation
- Schemas in `lib/validations.ts`
- Server Actions for mutations

## Environment Variables

### Required (Production)

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PRICE_PRO_MONTHLY=
STRIPE_PRICE_PRO_YEARLY=

# App
NEXT_PUBLIC_SITE_URL=
```

### Local Development

Copy `.env.example` to `.env.local` and fill in values.

## Testing Strategy

### Unit Tests (Vitest)

- Test utilities, validators, helpers
- Mock Supabase/Stripe clients
- Run: `npm run test`

### E2E Tests (Playwright)

- Critical user flows: auth, checkout, dashboard
- Run: `npm run test:e2e`
- Test against preview deployments

## CI/CD Pipeline

GitHub Actions workflow (`.github/workflows/ci.yml`):

1. **Lint & Typecheck** - ESLint, TypeScript, Prettier
2. **Unit Tests** - Vitest with coverage
3. **E2E Tests** - Playwright against built app
4. **Security Audit** - npm audit, audit-ci, Trivy
5. **Build** - Next.js production build
6. **Deploy Preview** - Vercel preview for PRs
7. **Deploy Production** - Vercel production on main merge

## Security Checklist

- [ ] All API routes verify authentication
- [ ] Webhook signatures verified
- [ ] RLS policies on all tables
- [ ] Service role key only in webhooks
- [ ] No secrets in client code
- [ ] CSP headers configured
- [ ] Rate limiting on auth endpoints
- [ ] Dependency scanning in CI

## Common Tasks

### Add New Feature

1. Create database migration (if needed)
2. Generate types: `npm run db:types`
3. Add Server Components for data fetching
4. Add Client Components for interactivity
5. Add Server Actions for mutations
6. Add tests
7. Update documentation

### Add New shadcn/ui Component

```bash
npx shadcn@latest add <component-name>
# Edit components/ui/<component-name>.tsx as needed
```

### Update Stripe Prices

1. Create prices in Stripe Dashboard
2. Update environment variables
3. Deploy - webhook syncs automatically

## Troubleshooting

### Random Logouts

- Check middleware calls `supabase.auth.getUser()`
- Verify cookie settings in Supabase dashboard
- Ensure `NEXT_PUBLIC_SITE_URL` matches deployment URL

### Webhook Failures

- Check `STRIPE_WEBHOOK_SECRET` matches Stripe dashboard
- Verify webhook URL is accessible (use ngrok for local)
- Check service role key has correct permissions

### Build Failures

- Run `npm run typecheck` locally
- Check for missing environment variables
- Verify Supabase types are up to date

## File Structure Reference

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
└── .github/workflows/    # CI/CD
```

## Do NOT

- ❌ Use `@supabase/auth-helpers-nextjs` (deprecated, breaks app)
- ❌ Use individual cookie methods (`get`, `set`, `remove`)
- ❌ Use `getSession()` in server code
- ❌ Put service role key in client components
- ❌ Skip webhook signature verification
- ❌ Disable RLS on tables
- ❌ Commit secrets to repository
- ❌ Modify generated `types/database.ts` manually
- ❌ Skip middleware session refresh
- ❌ Use `any` type - use proper types from `types/database.ts`

## Do

- ✅ Use three-client Supabase pattern
- ✅ Verify webhook signatures
- ✅ Use Server Components by default
- ✅ Use Zod for validation
- ✅ Write tests for new features
- ✅ Run lint/typecheck before commit
- ✅ Update documentation with changes
- ✅ Use semantic commit messages
- ✅ Keep dependencies updated
- ✅ Monitor CI/CD pipeline