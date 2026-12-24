# Bimi redesign
Recovered from the supplied Figma Make project (commit b3584b04e755ba31f26e0419036455a4460f8300). The React app retains its original layouts, responsive styling, theme and motion. New art is SVG authored for each of the 32 achievements; the 12 level illustrations are from the design and now also appear in the level list.

## Deployment (before merging)
1. Back up Supabase. Run `backend/migrations/20261225_redesign.sql` in the SQL Editor. It preserves the existing tables; old undated menu entries are copied into the week of the migration.
2. Ensure the backend Supabase key is the server-only service role key (never expose in the frontend). Set `BIMI_HOUSEHOLD_KEY` to a strong shared secret in the backend deployment. Deploy the backend branch after the migration. The two existing profile IDs remain 1/2; the shared key is not individual authentication. The legacy API routes remain unchanged and should be secured before public production use.
3. Frontend: Node 24, `npm ci`, `npm run typecheck`, `npm run build`. Publish **frontend/dist**, not unbuilt TSX. The default production API is the repo's existing Render backend; set VITE_API_URL to the preview backend URL for branch testing. Use the same household key at sign-in. For local dev, `npm run dev` proxies /api to localhost:8000.
4. Backend: from backend/, `python -m unittest discover -s tests -v`. Test actual Supabase on a non-production database before deploying.

No example rows are inserted. Database migrations have not been applied to the live service. The old weekly_menu API is retained for compatibility; the new dated menu is independent after the one-time migration. All app records are from the new API, including achievement progress from real chore logs.
