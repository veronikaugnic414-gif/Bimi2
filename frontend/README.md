# Bimi frontend

The active interface is built with React, TypeScript, Vite and Tailwind CSS. Its PWA uses a versioned static shell, on-demand WebP artwork and a remembered-device credential. The legacy `js/` and `css/` files are not the active app.

## Local development

```bash
npm ci
npm run dev
```

The Vite dev server proxies `/api` to localhost:8000. Run the backend separately. A public API origin can be configured through `VITE_API_URL`; never set private credentials in frontend environment variables.

## Verification and deployment

```bash
npm run typecheck
npm test # builds the app, then runs regression tests
```

Vercel: project root `frontend`, build output `dist`, Node 24. Read the [root deployment guide](../README.md#deployment) for backend/Supabase setup. If testing a separate preview frontend against the deployed backend, explicitly add its exact origin to `BIMI_CORS_ORIGINS` on your test backend. The app uses real household data and requires synchronization before writes.

## Artwork

`src/foodArtCatalog.ts` contains separate ingredient and prepared-recipe catalogues. WebP atlases in `src/assets/` provide original illustrations; the recipe form previews the automatic match. Unknown recipes use a neutral cooked-meal image. No image provider, subscription or runtime generation is required.

## Startup and privacy

The service worker caches the static shell and illustrations only. Live API data is not cached by the worker. A session snapshot can display last-confirmed data read-only while reconnecting. The remembered-device token is stored on the trusted device; the raw password is discarded after exchange. Profile → Forget this device clears local credentials. Key/signing-secret rotation invalidates remembered tokens. See [backend security notes](../backend/SECURITY.md).
