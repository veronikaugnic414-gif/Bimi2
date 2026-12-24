# Bimi redesign
Recovered from the supplied Figma Make project (commit b3584b04e755ba31f26e0419036455a4460f8300). The React app retains its original layouts, responsive styling, theme and motion. New art is SVG authored for each of the 32 achievements; the 12 level illustrations are from the design and now also appear in the level list.

## Deployment (before merging)
1. Back up Supabase. Run `backend/migrations/20261225_redesign.sql` in the SQL Editor. It preserves the existing tables; old undated menu entries are copied into the week of the migration.
2. Ensure the backend Supabase key is the server-only service role key (never expose in the frontend). Set `BIMI_HOUSEHOLD_KEY` to a strong shared secret in the backend deployment. Deploy the backend branch after the migration. The two existing profile IDs remain 1/2; the shared key is not individual authentication. The legacy API routes remain unchanged and should be secured before public production use.
3. Frontend: Node 24, `npm ci`, `npm run typecheck`, `npm run build`. Publish **frontend/dist**, not unbuilt TSX. The default production API is the repo's existing Render backend; set VITE_API_URL to the preview backend URL for branch testing. Use the same household key at sign-in. For local dev, `npm run dev` proxies /api to localhost:8000.
4. Backend: from backend/, `python -m unittest discover -s tests -v`. Test actual Supabase on a non-production database before deploying.

No example rows are inserted. Database migrations have not been applied to the live service. The old weekly_menu API is retained for compatibility; the new dated menu is independent after the one-time migration. All app records are from the new API, including achievement progress from real chore logs.

## Faster launch without paying for hosting
Render Free can sleep after 15 minutes without inbound traffic. A cold start can take about a minute; code cannot eliminate this infrastructure delay. Bimi now warms the service **when the user opens the app**, not with scheduled keep-alives. The API has a bounded retry window (90 s), with connection and read-only status. A successful response is reused within the browser tab session for up to 12 hours; no mood check-ins/notes are cached. The cache is invalidated when the access key changes or authorization fails. No cached data is used to submit changes until synchronization succeeds. The static PWA shell and content-hashed assets are pre-cached by the service worker. The first install still needs the network.

Apply `backend/migrations/20261226_fast_snapshot.sql` **after** the redesign migration. It gathers all 13 lists in a single private, service-role-only RPC. If the RPC is not installed, the API uses bounded concurrent queries; it never hides a permissions error as empty data. Multiple additions/deletions use bounded batches. API response latency is exposed as Server-Timing and the backend logs RPC vs fallback duration (no household content or keys).

### Test the branch
- Backend: `python -m unittest discover -s tests -v` from backend/.
- Frontend: `npm ci && npm run typecheck && npm run build && node --test tests/performance.test.mjs` from frontend/.
- On a preview environment with a test database, compare cold and warm requests in browser DevTools Network. Check /healthz, /v2/state, Server-Timing and the waterfall. Don't publish secrets or response bodies. Database and browser end-to-end performance have not been measured on production.

### Optional free serverless preview (Vercel Hobby)
Do not change the existing Render service or database until the preview is verified.
1. Create a new Vercel project from this branch, set the root directory to backend/ and framework to FastAPI (app/main.py).
2. Use a test Supabase project and run both migrations. Set server-only SUPABASE_URL, SUPABASE_KEY (service role), BIMI_HOUSEHOLD_KEY; set BIMI_ENABLE_LEGACY_SCHEDULER=0. A process-local APScheduler cannot reliably schedule jobs in a serverless instance. The redesigned dated menu does not need deletion. Legacy scheduled cleanup is not migrated.
3. Deploy the frontend preview from frontend/, build command npm run build, output directory dist. Set VITE_API_URL to the backend preview. Keep frontend and backend origin separate or configure a same-origin proxy. Never expose the service role key.
4. Verify all read/write flows and auth, measure cold/warm latency, then decide whether to switch. The free serverless plan still has cold starts and quotas. Supabase Free also pauses low-activity projects over a week.

For a longer-term Render-free architecture, migrate only the necessary API functions to Supabase Edge Functions or use authenticated Postgres RPC with strict RLS. Both require individual authentication and security testing; never send the database service role key to a browser.

## Remember this device
After a successful authenticated state response, the frontend stores a signed device token in localStorage for up to 365 days (sessionStorage fallback when persistent storage is unavailable). The raw household password is removed from sessionStorage after this exchange. No extra SQL migration or API request is required. Tokens are household-wide bearer credentials, not separate user identities; only use trusted devices. The Profile menu can forget the current device and clear its session cache. This removes the local credential but is not server-side per-device revocation. Rotating BIMI_HOUSEHOLD_KEY or the server-only signing secret invalidates all remembered devices. By default token signing derives from SUPABASE_KEY; optionally configure BIMI_DEVICE_SIGNING_SECRET separately. Deploy backend before frontend. No mood data is persisted in localStorage.
