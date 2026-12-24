# Security Advisor: Bimi server-only access

The current frontend uses the household FastAPI API, NOT direct Supabase browser access. The backend must use a server-only Supabase secret key or legacy service_role key, and the household key must already be configured. Never expose either secret on GitHub, in VITE_* variables or in screenshots.

## Deploy in order

1. Review the SQL migration and back up the database and existing policy definitions. Check whether any other client uses Supabase directly; this change intentionally removes browser role policies/privileges for the named Bimi tables.
2. Verify Render SUPABASE_KEY is a Supabase server-only secret key or the project's legacy service_role key (not publishable/anon). Verify BIMI_HOUSEHOLD_KEY is set. Deploy this PR's backend and frontend, then confirm authenticated /v2/state and check that legacy data endpoints return 401 without a household credential. Public /healthz remains accessible.
3. Apply backend/migrations/20261227_security_advisor.sql in Supabase SQL Editor after the two prior migrations. The transaction enables RLS, removes public client grants and policies on the specifically named Bimi tables, preserves data and grants the backend service role CRUD. It skips absent legacy aliases. It revokes public execution of rls_auto_enable() without deleting the event trigger and keeps the snapshot RPC server-only.
4. Review the verification query results and re-run Security Advisor. Test read/write flows with a test database or a test record you can undo. Existing unknown tables/views/functions, custom roles, exposed views, and additional advisor findings need separate review. Do not assume no other risks remain.

No production database changes were executed from this PR. The SQL migration must be reviewed against the real schema before running it. The household key is shared by both roommates; this is not individual user-level authorization and service_role bypasses RLS. Rotate exposed credentials immediately if you have previously published them. If the old client is still in use, upgrade it first, since old unauthenticated API requests now return 401.
