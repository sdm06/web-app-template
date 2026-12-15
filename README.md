# SaaS Boilerplate

A production-ready SaaS foundation built with **Next.js 16**, **React 19**, **Supabase**, **Stripe**, **Tailwind CSS v4**, and **shadcn/ui**.

A fresh clone runs in **demo mode** with typed mock data, so you can explore every page before creating any accounts. Connect Supabase and Stripe when you are ready to go live.

## Features

- **Authentication** — Supabase Auth with email/password, OAuth (GitHub, Google), password reset, and cookie-based session refresh.
- **Payments** — Stripe Checkout, Billing Portal, monthly/yearly plans, trials, and idempotent webhooks.
- **Database** — PostgreSQL migrations with Row Level Security, generated TypeScript types, and three purpose-built Supabase clients.
- **State** — Redux Toolkit store with typed hooks and separate auth and subscription slices.
- **UI** — Accessible shadcn/ui primitives, responsive marketing pages, dashboard shell, dark mode.
- **Typed content** — Every page reads from a local data file with an exported interface, so copy and pricing live in one place.
- **Quality** — Strict TypeScript, Zod validation, Biome for linting and formatting, Vitest + React Testing Library, and Playwright.
- **Secure CI** — Validation-only GitHub Actions workflow with secret scanning, dependency auditing, unit tests with coverage, and E2E tests. No deployment secrets required.
- **Agent ready** — `AGENTS.md` and `CLAUDE.md` explain the architecture and conventions to coding agents.

## Tech stack

| Layer       | Choice                                      |
| ----------- | ------------------------------------------- |
| Framework   | Next.js 16 (App Router, Turbopack, Proxy)   |
| Language    | TypeScript 7 (strict)                       |
| UI          | React 19, Tailwind CSS v4, shadcn/ui        |
| State       | Redux Toolkit + React Redux                 |
| Auth & data | Supabase (`@supabase/ssr`, PostgreSQL, RLS) |
| Payments    | Stripe 23 (Checkout, Billing Portal)        |
| Forms       | React Hook Form + Zod                       |
| Tooling     | Biome 2, Vitest 5 + RTL, Playwright         |
| Runtime     | Node.js 24                                  |

## Quick start

Requirements: Node.js 24 and npm 12.

```bash
git clone <your-repo-url>
cd saas-boilerplate
npm install
npm run dev
```

Open <http://localhost:3000>. Demo mode is enabled by default, so no environment file is required. To customize settings, copy the example file:

```bash
cp .env.example .env.local
```

### Demo mode

Demo mode renders typed mock data and skips all Supabase and Stripe network calls. It is controlled by `NEXT_PUBLIC_DEMO_MODE`:

- Unset or `true` → demo mode on (default for fresh clones and CI).
- `false` → real Supabase and Stripe integrations.

When you are ready for production, set `NEXT_PUBLIC_DEMO_MODE=false` and fill in the Supabase and Stripe variables below.

## Environment variables

Create `.env.local` from `.env.example`. Never commit real credentials.

| Variable                               | Required | Description                                                  |
| -------------------------------------- | -------- | ------------------------------------------------------------ |
| `NEXT_PUBLIC_DEMO_MODE`                | No       | `true` (default) renders mock data; `false` enables backends |
| `NEXT_PUBLIC_SITE_URL`                 | Yes      | Public site URL, used for metadata and redirects             |
| `NEXT_PUBLIC_APP_NAME`                 | No       | Product name shown in the header and metadata                |
| `NEXT_PUBLIC_GITHUB_URL`               | No       | GitHub link used in the footer                               |
| `NEXT_PUBLIC_SUPABASE_URL`             | Yes\*    | Supabase project URL                                         |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes\*    | Supabase publishable (anon) key                              |
| `SUPABASE_SERVICE_ROLE_KEY`            | Yes\*    | Service role key, server-only (webhooks, account deletion)   |
| `STRIPE_SECRET_KEY`                    | Yes\*    | Stripe secret key, server-only                               |
| `STRIPE_WEBHOOK_SECRET`                | Yes\*    | Stripe webhook signing secret                                |
| `STRIPE_PRICE_PRO_MONTHLY`             | Yes\*    | Stripe price ID for Pro monthly                              |
| `STRIPE_PRICE_PRO_YEARLY`              | Yes\*    | Stripe price ID for Pro yearly                               |
| `STRIPE_PRICE_ENTERPRISE_MONTHLY`      | Yes\*    | Stripe price ID for Enterprise monthly                       |
| `STRIPE_PRICE_ENTERPRISE_YEARLY`       | Yes\*    | Stripe price ID for Enterprise yearly                        |

\* Required only when `NEXT_PUBLIC_DEMO_MODE=false`.

## Project structure

```text
.
├── app/
│   ├── (auth)/                 # login, signup, forgot/reset password
│   ├── (dashboard)/            # dashboard, billing, account
│   ├── (marketing)/            # home, pricing, docs, about, contact, changelog, legal
│   ├── api/stripe/webhook/     # Stripe webhook handler
│   ├── api/subscription/       # current subscription JSON
│   ├── auth/callback/          # Supabase OAuth / email callback
│   ├── layout.tsx              # root layout, metadata, fonts
│   └── providers.tsx           # theme, Redux, auth lifecycle, and toast providers
├── components/
│   ├── ui/                     # shadcn/ui primitives (owned code)
│   ├── marketing/              # marketing sections and header/footer
│   ├── dashboard/              # dashboard shell and account forms
│   └── forms/                  # shared form controls
├── hooks/                      # useAuth, useSubscription, useMobile (thin Redux wrappers)
├── store/
│   ├── index.ts                # makeStore, RootState, AppDispatch
│   ├── hooks.ts                # typed useAppDispatch / useAppSelector
│   ├── selectors.ts            # auth and subscription selectors
│   ├── provider.tsx            # client-side Redux Provider
│   └── slices/                 # auth and subscription slices + tests
├── test/                       # shared RTL render helper
├── lib/
│   ├── supabase/               # browser, server, and service clients
│   ├── stripe/                 # server SDK, price mapping, server actions
│   ├── auth/                   # server auth helpers and account actions
│   ├── plans.ts                # plans, prices, and formatting (client-safe)
│   ├── demo.ts                 # demo user and subscription
│   ├── site.ts                 # navigation, footer, site config
│   └── validations.ts          # Zod schemas
├── supabase/migrations/        # database schema, RLS, triggers, storage
├── types/                      # shared TypeScript types
├── proxy.ts                    # Next.js 16 request proxy (session refresh)
└── .github/workflows/ci.yml    # validation-only CI
```

Every route keeps its content in a sibling data file:

```text
app/(marketing)/pricing/page.tsx   → app/(marketing)/pricing/pricing.ts
app/(marketing)/docs/page.tsx      → app/(marketing)/docs/docs.ts
app/(dashboard)/dashboard/page.tsx → app/(dashboard)/dashboard/dashboard.ts
```

Each data file exports an explicit interface and a constant that the page passes to presentational components as props. Backend data follows the same rule: server helpers return typed shapes such as `SubscriptionSummary` from `types/subscription.ts`.

## Architecture

### Three Supabase clients

Use the right client for the environment:

```typescript
// lib/supabase/client.ts — browser only
import { createBrowserClient } from '@supabase/ssr';

// lib/supabase/server.ts — Server Components, Server Actions, Route Handlers
import { createServerClient } from '@supabase/ssr';

// lib/supabase/service.ts — trusted server code only (bypasses RLS)
import { createClient } from '@supabase/supabase-js';
```

Never import the service client into a client component. Environment variables are validated at call time, so a missing configuration fails with a descriptive error instead of a silent `undefined`.

### Session refresh in the proxy

`proxy.ts` exports `proxy`, the Next.js 16 replacement for `middleware`. On every request it calls `supabase.auth.getUser()` to refresh expired tokens and redirects unauthenticated users away from protected routes. Do not remove that call: it is what keeps sessions alive.

### Stripe

- `lib/plans.ts` holds client-safe plan and pricing data.
- `lib/stripe/stripe.ts` is the server-only SDK.
- `lib/stripe/prices.ts` maps plan + interval to environment price IDs.
- `lib/stripe/actions.ts` contains Server Actions for checkout, the billing portal, subscription status, cancel, and reactivate.
- `app/api/stripe/webhook/route.ts` verifies the signature, uses the service client, and syncs customers, subscriptions, products, and prices.

Checkout and portal actions are submitted with `<form action={...}>`, so no secret ever reaches the browser.

### State management

[Redux Toolkit](https://redux-toolkit.js.org/) owns client state:

- `store/index.ts` exports `makeStore()`, `RootState`, and `AppDispatch`. `StoreProvider` creates one store per browser session, which keeps SSR requests isolated.
- `store/slices/auth-slice.ts` stores the current `AppUser` and exposes the `refreshUser` async thunk.
- `store/slices/subscription-slice.ts` stores `SubscriptionSummary` and exposes the `fetchSubscription` async thunk.
- `store/hooks.ts` exports typed `useAppDispatch` and `useAppSelector`; `store/selectors.ts` keeps selector logic in one place.
- `hooks/use-auth.tsx` wires `AuthProvider` to Supabase `onAuthStateChange` and exposes `useAuth`. `hooks/use-subscription.ts` exposes `useSubscription`. Both are thin wrappers, so components never read store internals directly.

Add a new slice for new global state rather than a React Context. Keep server-only data in Server Components; put only serializable browser state in the store.

## Database setup

```bash
# Apply migrations to a linked project
npm run db:push

# Or reset a local Supabase instance
npm run db:reset

# Regenerate types after schema changes
npm run db:types
```

The initial migration creates profiles, Stripe customer/subscription tables, products, prices, RLS policies, `updated_at` triggers, a new-user trigger, and the public `avatars` storage bucket.

## Stripe setup

1. Create monthly and yearly prices for Pro and Enterprise in the Stripe Dashboard.
2. Add the four price IDs and `STRIPE_SECRET_KEY` to your environment.
3. Forward webhooks locally:

   ```bash
   stripe login
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

4. Copy the printed signing secret into `STRIPE_WEBHOOK_SECRET`.
5. For production, point the webhook at `https://your-domain.com/api/stripe/webhook` and subscribe to:
   `customer.subscription.*`, `customer.created`, `customer.updated`, `invoice.paid`, `invoice.payment_failed`, `checkout.session.completed`, `product.*`, and `price.*`.

Set `NEXT_PUBLIC_DEMO_MODE=false` after the keys are in place.

## Testing and quality

```bash
npm run lint          # Biome lint + format check
npm run lint:fix      # Apply safe fixes
npm run typecheck     # tsc --noEmit
npm test              # Vitest unit and React Testing Library component tests
npm run test:coverage # Vitest with coverage
npm run test:e2e      # Playwright (all configured browsers)
npm run secrets:check # Scan tracked and untracked files for credentials
```

Unit and component tests live next to the code as `*.test.ts` / `*.test.tsx`. Use the `renderWithStore` helper in `test/test-utils.tsx` to render components with a fresh Redux store. The Playwright suite runs against a production build in demo mode, so it needs no backend credentials. Install browsers once with `npx playwright install`.

## CI

`.github/workflows/ci.yml` runs on pushes and pull requests to the default branch (`main` or `master`):

1. Biome lint and format check
2. TypeScript typecheck
3. Secret scan
4. Dependency audit
5. Unit and React Testing Library component tests with coverage
6. Production build + Playwright E2E (Chromium)

CI is validation-only and requires no secrets. Deploy with the **Vercel Git integration** by importing the repository and adding environment variables in Vercel. Supabase migrations can be applied with the Supabase CLI or a CI step of your own.

## Security

- Service role keys and Stripe secrets stay in server-only modules.
- Stripe webhook signatures are verified before any database write.
- RLS is enabled on every application table.
- Storage policies restrict avatar uploads to the owner.
- CSP, HSTS, and related headers are configured in `next.config.ts`.
- `scripts/check-secrets.mjs` runs in the pre-commit hook and in CI.

## Scripts

| Script                   | Purpose                         |
| ------------------------ | ------------------------------- |
| `npm run dev`            | Start the development server    |
| `npm run build`          | Production build                |
| `npm run start`          | Serve the production build      |
| `npm run lint`           | Biome check                     |
| `npm run lint:fix`       | Biome check with safe fixes     |
| `npm run format`         | Biome format with writes        |
| `npm run typecheck`      | TypeScript typecheck            |
| `npm test`               | Vitest unit and component tests |
| `npm run test:coverage`  | Vitest with coverage            |
| `npm run test:e2e`       | Playwright tests                |
| `npm run secrets:check`  | Secret scanner                  |
| `npm run db:push`        | Apply Supabase migrations       |
| `npm run db:reset`       | Reset the local database        |
| `npm run db:types`       | Regenerate `types/database.ts`  |
| `npm run security:audit` | `npm audit --audit-level=high`  |

## License

MIT. See [LICENSE](LICENSE).
