<div align="center">
  <img src="frontend/icons/bimi-monogram-192.png" width="96" alt="Bimi monogram" />
  <h1>bimi.</h1>
  <p><strong>Make shared living feel like home.</strong></p>
  <p>A cozy household planner for roommates: organize everyday responsibilities, food, finances, plants and little wins in one place.</p>
  <p><a href="https://bimi2.vercel.app/">Open Bimi</a> · <a href="#getting-started">Run locally</a> · <a href="#deployment">Deploy</a> · <a href="backend/SECURITY.md">Security guide</a></p>
</div>

> Bimi is currently a private, two-profile household app. Its source repository is public, but household data requires a shared access credential. No sample records are shipped.

## What Bimi does

| Space | Features |
| --- | --- |
| Home | Personal greetings, daily mood check-ins, household overview, quick access and breakfast/lunch/dinner suggestions ranked by fridge ingredients |
| Food | Categorized recipe library, automatic illustrations of finished dishes, weekly meal planning, fridge inventory with use-by dates and shopping lists |
| Calendar | Shared events and rotating household duties |
| Checklist | Everyday household tasks and completion tracking |
| Budget | Shared expenses, monthly limit and spending overview |
| Points | Searchable point-earning chores, activity history, levels and illustrated achievements |
| Plants | Watering schedules, plant care information and watering history |

Bimi is responsive, with a mobile-first installable PWA, light/dark themes, original paper-collage artwork, and reduced-motion support. Recipe artwork is selected locally from an illustration catalogue using the recipe's name and preparation details; it never substitutes a raw ingredient for a recipe image. Unknown dishes use a neutral prepared-meal illustration. Meal suggestions combine the user’s saved recipes and locally authored recipe ideas; they rank by ingredient-name coverage, display missing products, and let the user add only missing, unlisted items to shopping. No external AI API or extra database calls are needed for recommendations. Unknown stock quantities are never assumed sufficient.

## Architecture

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4 |
| Backend | Python, FastAPI, Pydantic |
| Database | Supabase / PostgreSQL |
| Production hosting | Vercel (frontend), Render (backend) |
| Tests | Node built-in test runner, Python unittest |

```mermaid
flowchart LR
  A["Browser / installed PWA"] -->|"HTTPS · household credential"| B["FastAPI · /v2"]
  B -->|"Server-only credential"| C[("Supabase / PostgreSQL")]
  A --> D["Local image catalogue & static cache"]
```

A remembered device uses a signed, household-wide token instead of retaining the raw password. The service worker caches the static shell and versioned artwork; authenticated API responses are not placed in its cache. Session snapshots can show last-confirmed data while reconnecting, but changes require a successful synchronization.

## Repository

```text
Bimi2/
├── frontend/
│   ├── src/             # Active React application, artwork, API client
│   ├── icons/           # PWA and browser icons
│   ├── tests/           # Frontend regression tests
│   ├── sw.js            # Service worker
│   └── vite.config.ts
├── backend/
│   ├── app/             # FastAPI, routers, schemas and database client
│   ├── migrations/      # Ordered changes to the existing database
│   ├── tests/           # API and security regression tests
│   └── SECURITY.md      # Deployment and database access checklist
└── .github/             # Project contribution and CI configuration
```

The previous static JavaScript/CSS client is retained for compatibility/reference under `frontend/js/` and `frontend/css/`; Vite builds the active React application in `frontend/src/`.

## Getting started

**Prerequisites:** Node.js 24, npm, Python 3.12+, and a separate test Supabase project containing the existing Bimi schema. The migrations in this repository extend an existing schema; they do not recreate every legacy table from scratch.

```bash
git clone https://github.com/veronikaugnic414-gif/Bimi2.git
cd Bimi2
```

### 1. Backend

```bash
cd backend
python -m venv .venv
# macOS/Linux:
source .venv/bin/activate
# Windows PowerShell: .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

Copy `backend/.env.example` to `backend/.env` and fill in the server-only credentials for your **test** Supabase instance. Never commit the resulting file.

```bash
uvicorn app.main:app --reload --port 8000
```

Health check: [http://localhost:8000/healthz](http://localhost:8000/healthz). Keep the backend running.

### 2. Frontend

In another terminal, from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

Open the local address printed by Vite (normally http://localhost:5173). Development requests are proxied to the local backend by default. Enter your test household key when prompted. Production uses the configured API origin.

### 3. Tests

No live household credentials or database are needed for these regression tests.

```bash
# frontend/
npm ci
npm run typecheck
npm test # builds the app, then runs regression tests

# backend/
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
```

## Deployment

### Vercel — frontend

- Root directory: `frontend`
- Node.js: 24
- Install: `npm ci`
- Build: `npm run build`
- Output: `dist`
- `VITE_API_URL`: public HTTPS origin of the backend (not a secret).

### Render — backend

- Root directory: `backend`
- Build: `pip install -r requirements.txt`
- Start: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Health check: `/healthz`
- Configure the private environment variables listed in [backend/.env.example](backend/.env.example). The Supabase secret/service-role key stays exclusively on the server. The production Bimi origin and standard local Vite origins are allowed by default. For a separate Vercel preview, add its exact HTTPS origin to the backend’s `BIMI_CORS_ORIGINS` variable before testing.

### Supabase

For an existing Bimi schema, back up and review the SQL before applying any missing migration in order:

1. [Redesign schema](backend/migrations/20261225_redesign.sql)
2. [Fast snapshot RPC](backend/migrations/20261226_fast_snapshot.sql)
3. [Server-only access / RLS hardening](backend/migrations/20261227_security_advisor.sql)
4. [Meal categories](backend/migrations/20261228_meal_types.sql) — required before deploying categorized recipe and menu writes; preserves uncategorized historical records.

Read the [security guide](backend/SECURITY.md) before changing RLS policies. Verify the authenticated snapshot and CRUD operations against a test database. Do not reapply migrations blindly to production.

## Performance and troubleshooting

- Opening Bimi warms the backend; a sleeping free Render instance can still have a noticeable cold start. The static PWA shell and versioned illustrations are cached independently.
- The snapshot endpoint can use one database round trip via an optional SQL RPC. A bounded fallback handles an absent RPC; authorization errors are not disguised as empty data.
- If a deployment appears stale, wait for Vercel, close old app tabs and reload. Do not clear site storage unnecessarily, because that also clears the remembered-device token.
- If the connection fails, check backend health and deployment logs (without publishing credentials), followed by the Supabase project's availability and configuration.
- See [hosting notes](docs/hosting.md) for a separate serverless preview and release checklist.

## Security and current scope

- Shared access is suitable for the current trusted household, not a fully isolated multi-tenant public app.
- The two profiles are fixed in the current implementation; a future public release needs individual authentication and household-level authorization.
- A fresh database still needs the legacy schema; migration files are not a full clean-install bootstrap.
- The real production RLS configuration, deployment variables and private data are validated separately by the owner.

Report security issues privately using the reporting guidance in [SECURITY.md](SECURITY.md). Before merging changes, run tests and review the pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

<p align="center">Designed for the little things that make a house a home.</p>

## Two private households (code-only sign-in)

Bimi supports the original household and one independent second household, using
the same deployment and Supabase project. No OAuth account or avatar upload is
required. The household code is shared by members of that household; profile
selection is attribution, **not individual authentication**. The device receives
a signed, household-bound token (valid up to one year) instead of remembering the
raw code persistently. Changing the household code invalidates its old tokens.
The profile chooser shows only the names returned by the authenticated API.

### Set up the second household

1. Back up the existing Supabase database. Keep its existing public tables and
   settings unchanged. Apply `backend/migrations/20261228_guest_household.sql`
   in the Supabase SQL Editor. It creates a separate, empty `bimi_guest` schema
   with a snapshot RPC; it does not copy, alter or delete public household data.
2. In Supabase **Data API settings → Exposed schemas**, add `bimi_guest` without
   removing `public`. The migration grants access only to `service_role`, enables
   RLS, and denies access to public client roles. Verify the existing public
   schema was secured by the security-advisor migration before enabling guests.
3. In Render, keep the existing `BIMI_HOUSEHOLD_KEY`, server-only Supabase
   credentials and Telegram environment variables. Set a new, distinct
   `BIMI_GUEST_HOUSEHOLD_KEY` (at least 24 characters; use a password manager to
   generate a strong random value). Never commit either code. Optional names:
   `BIMI_GUEST_MEMBER_1` (default Кіра) and `BIMI_GUEST_MEMBER_2` (default Хлопець Кіри).
4. Deploy the backend before deploying the new frontend. Open Bimi in separate
   private browser sessions, sign in using each code, and confirm both homes
   have independent shopping lists and profiles. The second home's Telegram
   button is absent, and both the v2 and legacy Telegram routes reject guest
   credentials. Existing legacy endpoints remain limited to the original home.

The second schema uses the same project quotas; no second Supabase project or
additional Render service is needed. A free sleeping Render service can still
take time on its first request. Authentication metadata uses an independent,
database-free endpoint; household state loads with the existing single RPC,
and a credential-bound session cache can display previously confirmed data
while revalidating. No automatic background traffic is sent to keep Render awake.

Use **Change household** or **Forget this device & sign out** before letting
someone else use the same device. Shared-code access means both members can
choose either profile in their own household; it is not a personal password.
