# Security Policy

## Reporting a vulnerability

Do not open a public issue for a security problem. Report it privately to the maintainers:

- Email: security@example.com
- Or use GitHub's private vulnerability reporting for this repository.

Include the affected route or file, reproduction steps, and the impact you believe it has. You should receive an acknowledgement within a few business days.

## Supported versions

Only the latest commit on `main` is supported with security fixes.

## Baseline protections

This template ships with:

- Supabase RLS enabled on every application table with explicit policies.
- Stripe webhook signature verification before any database write.
- Service role keys and Stripe secrets confined to server-only modules.
- Session refresh and protected-route checks in `proxy.ts`.
- CSP, HSTS, and related response headers in `next.config.ts`.
- A credential scanner (`npm run secrets:check`) enforced in the pre-commit hook and CI.

If you fork the template, review the policies, headers, storage rules, and third-party integrations for your own threat model before going to production.
