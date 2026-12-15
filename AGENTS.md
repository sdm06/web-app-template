# AGENTS.md

Instructions for AI coding agents working in this repository. Follow them strictly; they describe how the template is wired and where new code belongs.

## Project overview

Production-ready SaaS boilerplate:

- **Next.js 16** — App Router, React 19, Turbopack, request `proxy`
- **Supabase** — PostgreSQL, Auth, Storage, Row Level Security
- **Stripe** — Checkout, Billing Portal, subscriptions, webhooks
- **Redux Toolkit** — client state for auth and subscriptions, with typed hooks
- **Tailwind CSS v4 + shadcn/ui** — accessible, owned UI components
- **TypeScript 7** — strict mode
- **Biome 2** — the only linter and formatter (no ESLint, no Prettier)
- **Vitest 5 + Playwright** — unit and end-to-end tests

Node.js 24 is the supported runtime (`.nvmrc`).

## Commands

```bash
npm run dev            # development server
npm run build          # production build
npm run start          # serve the production build
npm run lint           # biome check (lint + format)
npm run lint:fix       # biome check --write
npm run typecheck      # tsc --noEmit
npm test               # vitest run
npm run test:e2e       # playwright test
npm run secrets:check  # credential scanner
npm run db:push        # supabase db push
npm run db:reset       # supabase db reset
npm run db:types       # regenerate types/database.ts
```

Before finishing any task, run at minimum:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

Run `npm run secrets:check` whenever you touch environment handling, configuration, or docs.

## Demo mode

`lib/demo.ts` exports `isDemoMode`:

```ts
export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false';
```

Demo mode is on by default so a fresh clone and CI work without Supabase or Stripe. When it is on:

- `lib/auth/server.ts` returns a typed `demoUser`.
- `lib/stripe/actions.ts` returns a typed `demoSubscription` and simulates checkout/portal.
- The proxy skips Supabase entirely.
- Auth pages show demo toasts instead of calling Supabase.
- `app/api/subscription/route.ts` returns the demo subscription.

Never add a code path that requires credentials to render a page in demo mode. When adding a feature, decide what it renders in demo mode and keep that data typed.

## Data files (required pattern)

Page content and mock data must live in a data file, not inline in JSX:

```text
app/(marketing)/pricing/page.tsx    → app/(marketing)/pricing/pricing.ts
app/(marketing)/docs/page.tsx       → app/(marketing)/docs/docs.ts
app/(marketing)/about/page.tsx      → app/(marketing)/about/about.ts
app/(dashboard)/dashboard/page.tsx  → app/(dashboard)/dashboard/dashboard.ts
```

Each data file:

1. Declares and exports an interface (or type).
2. Exports a constant typed with that interface.
3. Contains only serializable data and icons that can be passed as props.

The page imports the data and passes slices to presentational components as props. Components should not import page data directly.

Backend data follows the same rule: define a typed shape (for example `types/subscription.ts`) and return it from a server helper. Do not leak raw Supabase or Stripe objects into components.

## Supabase clients

Use the correct client; mixing them breaks auth, RLS, or webhooks.

```ts
// lib/supabase/client.ts — browser only, Client Components
import { createBrowserClient } from '@supabase/ssr';

// lib/supabase/server.ts — Server Components, Server Actions, Route Handlers
import { createServerClient } from '@supabase/ssr';

// lib/supabase/service.ts — trusted server code only, bypasses RLS
import { createClient } from '@supabase/supabase-js';
```

- The three modules validate their environment variables and throw a descriptive error when unset.
- Never import `lib/supabase/service.ts` into client code.
- Use `supabase.auth.getUser()` in server code. Do not use `getSession()` to trust a user.
- The service client is for webhooks, account deletion, and other trusted jobs only.

### Sessions and the proxy

Next.js 16 renamed `middleware` to `proxy`. The root `proxy.ts` exports `proxy` and delegates to `lib/supabase/middleware.ts`.

`lib/supabase/middleware.ts` calls `supabase.auth.getUser()` on every non-demo request and redirects unauthenticated users from `/dashboard`, `/account`, `/admin`, and `/billing`. Keep that call; removing it causes random logouts.

## Auth rules

- Server Components: `getCurrentUser()` from `lib/auth/server.ts`.
- Client Components: `useAuth()` from `hooks/use-auth.tsx`, which reads the Redux auth slice.
- Server Actions: verify the user before mutating.
- Protected redirects use `safeRedirectPath()` so only internal paths are accepted.
- Auth callbacks live in `app/auth/callback/route.ts`.

## State (Redux Toolkit)

Client state lives in `store/`, not in React Context.

- `store/index.ts` exports `makeStore()`, `RootState`, and `AppDispatch`. `StoreProvider` in `store/provider.tsx` creates one store per browser session.
- `store/slices/auth-slice.ts` owns the `AppUser` plus the `refreshUser` thunk. `store/slices/subscription-slice.ts` owns `SubscriptionSummary` plus the `fetchSubscription` thunk.
- Components use `useAppDispatch` / `useAppSelector` from `store/hooks.ts`; selectors live in `store/selectors.ts`.
- `hooks/use-auth.tsx` and `hooks/use-subscription.ts` are the public wrappers. `AuthProvider` subscribes to Supabase `onAuthStateChange`; keep components on the hooks instead of reading store internals.
- Add new global state as a slice. Keep state serializable: store plain data and errors as strings, not `Error` objects.
- Wrap test renders with `renderWithStore` from `test/test-utils.tsx` so Redux-connected components get a fresh store.

## Stripe rules

- `lib/plans.ts` is client-safe plan and price display data. It must not import Stripe.
- `lib/stripe/stripe.ts` is server-only and imports `server-only`.
- `lib/stripe/prices.ts` maps plan + interval to environment price IDs.
- `lib/stripe/actions.ts` holds Server Actions. Checkout and portal are submitted with `<form action={...}>`.
- Always include `supabase_user_id` in Stripe metadata.
- Webhooks must verify the signature, use the service client, and return quickly.

Webhook invariants:

```ts
const event = getStripe().webhooks.constructEvent(body, signature, webhookSecret);
const supabase = createServiceClient();
```

Handle at least `customer.subscription.created|updated|deleted`, `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`, and product/price events. In the 2026 Stripe API, the subscription period end is on `subscription.items.data[0].current_period_end`, and invoice subscription data is under `invoice.parent.subscription_details.subscription`.

## Database and RLS

- Migrations live in `supabase/migrations/`.
- Every table must have RLS enabled and explicit policies. No wildcard policies.
- The service role bypasses RLS; use it only in trusted server code.
- Never edit `types/database.ts` by hand. Regenerate with `npm run db:types`.
- The new-user trigger in the initial migration creates a profile row.
- The `avatars` storage bucket is public for reads; uploads, updates, and deletes are restricted to the owner's folder.

## Components

- Default to Server Components. Add `'use client'` only for hooks, events, browser APIs, or state.
- shadcn/ui primitives live in `components/ui/`; own and edit them directly.
- Use `cn()` from `lib/utils.ts` for class merging.
- Marketing sections go in `components/marketing/`, dashboard pieces in `components/dashboard/`, shared form controls in `components/forms/`.
- Keep components presentational when possible and accept typed props.

## Styling

- Tailwind CSS v4 with CSS variables in `app/globals.css`.
- Use the semantic tokens (`bg-background`, `text-muted-foreground`, `border`, `primary`) rather than raw colors, except for status colors.
- Dark mode uses the `class` strategy through `next-themes`.
- Follow the existing spacing, typography, and rounded-corner conventions.

## Forms and validation

- Use React Hook Form with Zod for client forms.
- Zod schemas live in `lib/validations.ts`.
- Server Actions re-parse input with the same schema before writing.
- Show actionable error messages near the field or as an inline status.

## Testing

- Unit and component tests: `*.test.ts` / `*.test.tsx`, run with `npm test`. Component tests use React Testing Library and the `renderWithStore` helper.
- E2E tests: `e2e/*.spec.ts`, run against a production build.
- E2E runs in demo mode and must not require secrets.
- Add or update tests for any changed behavior.
- Prefer role/label selectors in Playwright; raw `text=` selectors often match multiple nodes.

## CI and deployment

`.github/workflows/ci.yml` runs on push and pull request to the default branch (`main`, and `master` for this clone):

1. Biome lint/format check
2. Typecheck
3. Secret scan
4. Dependency audit
5. Vitest unit and component tests with coverage
6. Build + Chromium E2E

CI is validation-only and uses no repository secrets. Deployment is handled by the Vercel Git integration, not by CI. Do not add deployment jobs or require deployment secrets in CI.

## Git workflow

- Do non-trivial work on a topic branch: `git switch -c feat/short-description`. Do not commit directly to a shared default branch.
- Keep commits small and focused. One logical change per commit; do not mix refactors, formatting churn, and behavior changes when they can be separated.
- Follow [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): subject`.
  - Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `revert`, `ci`, `build`.
  - Use an imperative, lower-case subject with no trailing period, ideally 72 characters or fewer.
  - Explain **why** in the body, wrapped at 72 characters. Reference issues in the footer (`Refs #123`) and use `BREAKING CHANGE:` for incompatible changes.
- Stage deliberately with `git add -p` (or explicit paths), then review `git diff --cached` before committing.
- Run `npm run lint && npm run typecheck && npm test && npm run build` before committing. The pre-commit hook also runs the secret scan and Biome, and the commit-msg hook runs Commitlint.
- Sync before pushing with `git pull --rebase origin <branch>`. Resolve conflicts locally and re-run verification afterward.
- Never rewrite published history or force-push shared branches. Fix a bad published commit with `git revert`.
- Do not commit generated or local artifacts: `.next/`, `coverage/`, `playwright-report/`, `test-results/`, `*.tsbuildinfo`, `.env*` (except `.env.example`).
- Never commit credentials. If a secret is committed, remove it, rotate it, and treat the history as compromised.
- Push only after verification passes. Open a pull request with a summary, screenshots for UI changes, and a test plan; keep PRs reviewable in size.
- Tag releases with semantic versions (`v1.2.3`) once the default branch is green.

## Secrets

- Never commit real credentials.
- `.env.example` contains placeholders only.
- `.env`, `.env.local`, and `.env.*.local` are ignored.
- Client-visible variables must start with `NEXT_PUBLIC_` and must never hold secrets.
- `scripts/check-secrets.mjs` runs in the pre-commit hook and CI. If it flags something, remove the credential and rotate it.

## Do not

- Do not use `@supabase/auth-helpers-nextjs`.
- Do not use individual cookie methods (`get`, `set`, `remove`); use `getAll` / `setAll`.
- Do not call `getSession()` in server code to authenticate a user.
- Do not put the service role key or Stripe secret in client components.
- Do not skip webhook signature verification.
- Do not disable RLS.
- Do not commit `.env` files or secrets.
- Do not edit generated database types.
- Do not add ESLint, Prettier, or audit-ci; Biome is the single tool.
- Do not add `middleware.ts`; use `proxy.ts`.
- Do not use `any`; define types in `types/`.

## Do

- Use the three-client Supabase pattern.
- Keep page data in typed data files and pass it as props.
- Prefer Server Components and Server Actions.
- Validate input with Zod on the client and server.
- Add tests for new behavior.
- Run lint, typecheck, tests, and build before finishing.
- Update README, AGENTS.md, and CLAUDE.md when architecture or commands change.
- Use semantic commit messages (Commitlint is configured).
