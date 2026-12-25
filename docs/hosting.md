# Hosting and performance notes

The current deployment has a Vercel frontend, Render backend and Supabase database. Keep the current production service running while testing alternative infrastructure.

## Free-tier alternative: serverless preview

If backend cold starts are unacceptable, prototype a separate serverless FastAPI deployment (for example, Vercel). Verify the provider's current free-plan terms, Python support and quotas before committing to it.

- Use a separate test database with the existing schema and reviewed migrations.
- Keep all secrets on the server and set `BIMI_ENABLE_LEGACY_SCHEDULER=0`. A process-local scheduler is not reliable on ephemeral/serverless instances.
- Configure the preview frontend's public `VITE_API_URL` and add its exact origin to the preview backend's `BIMI_CORS_ORIGINS`.
- Validate reading/writing all modules, access checks, notification needs, and cold/warm latency before switching production.

A longer-term alternative is migrating selected API functions to Supabase Edge Functions or authenticated Postgres RPC with household-scoped RLS. This is architectural work, not a one-click hosting migration. Never expose a service-role credential to a browser.

## Release checklist

- [ ] Check the pull request and CI, and confirm a successful preview build.
- [ ] Confirm production backend health and authenticated `/v2/state`.
- [ ] Confirm new and existing recipe art, point search/awards and responsive layouts.
- [ ] Review Supabase Security Advisor and the actual live table/function grants; test against a separate instance.
- [ ] Back up before any schema changes. Do not log in with production credentials on an untrusted device.
- [ ] Review cold/warm request timing and error logs, without sharing private response bodies.
