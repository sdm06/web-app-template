# CLAUDE.md

This repository's full agent instructions live in [AGENTS.md](AGENTS.md). Read that file first. The short version:

## Stack

Next.js 16 (App Router, `proxy.ts`), React 19, TypeScript 7 strict, Supabase, Stripe 23, Redux Toolkit, Tailwind CSS v4, shadcn/ui, Biome 2, Vitest 5 + RTL, Playwright. Node.js 24.

## Commands

```bash
npm run dev
npm run lint        # biome check (lint + format)
npm run lint:fix
npm run typecheck
npm test
npm run test:e2e
npm run build
npm run secrets:check
```

## Non-negotiables

- **Demo mode first.** `lib/demo.ts` exports `isDemoMode`, on unless `NEXT_PUBLIC_DEMO_MODE=false`. Every page must render without Supabase or Stripe credentials.
- **Data files.** Page copy and mock data live in a sibling file with an exported interface and constant, passed to components as props. Examples: `app/(marketing)/pricing/pricing.ts`, `app/(dashboard)/dashboard/dashboard.ts`.
- **Supabase clients.** Browser: `lib/supabase/client.ts`. Server: `lib/supabase/server.ts`. Service role: `lib/supabase/service.ts` (trusted server only, bypasses RLS). Never mix them.
- **Session refresh.** `proxy.ts` → `lib/supabase/middleware.ts` must call `supabase.auth.getUser()`.
- **State.** Client state lives in Redux Toolkit slices under `store/`. Use `useAuth()` / `useSubscription()` or typed store hooks; do not add new React Context state layers. Tests use `renderWithStore` from `test/test-utils.tsx`.
- **Stripe.** Plan display data in `lib/plans.ts` (client-safe). Server SDK in `lib/stripe/stripe.ts` (server-only). Checkout/portal are Server Actions submitted via forms. Verify webhook signatures with the service client.
- **RLS.** Every table has explicit policies. Migrations live in `supabase/migrations/`. Never edit `types/database.ts`.
- **Biome only.** No ESLint, no Prettier, no audit-ci.
- **CI is validation-only.** No deployment secrets or Vercel jobs; deployment uses the Vercel Git integration.
- **No secrets in git.** Run `npm run secrets:check` before finishing.

Run `npm run lint && npm run typecheck && npm test && npm run build` before you call a task done.
