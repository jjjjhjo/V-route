# V.ROUTE

A multilingual travel map and itinerary planner with an interactive Clear Liquid Glass interface.

## Run locally

Prerequisite: Node.js 22 or later.

```bash
npm install
npm run dev
```

## Environment variables

Copy `.env.example` to `.env.local` for local development. Never commit `.env.local` or paste secret values into `VITE_*` variables.

- `TOUR_API_KEY`: Korea Tourism Organization TourAPI key. It is used only by the server-side `/api/tour` proxy. Without it, the app uses its bundled destination catalog and other photo fallbacks.
- `GEMINI_API_KEY`: Optional Google Gemini API key. When configured, AI itinerary requests are sent from the server to Google Gemini. Without it, the planner uses the built-in offline itinerary generator and sends no prompt to an AI provider.
- `GEMINI_MODEL`: Optional model override; defaults to `gemini-3.8-flash`.
- `TRUST_PROXY_HOPS`: Optional Express setting for self-hosted deployments. Set to the exact number of trusted reverse proxies (1–5) only when the app is actually behind those proxies. Leave unset for direct/local access. Vercel's `/api` functions use the platform-provided client IP header separately.

For Vercel, add `TOUR_API_KEY` and (if AI generation is desired) `GEMINI_API_KEY` under Project → Settings → Environment Variables. Add them to Production and Preview only when needed. Do not add the `VITE_` prefix. After moving a previously exposed TourAPI key out of frontend code, revoke that old key at its provider and create a new one; add only the replacement to Vercel. Never place a real secret in this repository.

## Project checks

```bash
npm test
npm run lint
npm run build
```

Itinerary days, notes, and saved-place IDs are stored in the browser's local storage. When the user requests AI planning and `GEMINI_API_KEY` is configured, the travel prompt and planning context are sent to Google Gemini. Photo lookup calls the same-origin `/api/tour` proxy; only that server route reads `TOUR_API_KEY`. Wikipedia and Wikimedia Commons are queried from the browser for photo metadata. Interactive map tiles are requested from OpenStreetMap with a standards-compliant `strict-origin-when-cross-origin` referrer policy. See the in-app privacy notice for a concise summary.

The app preserves the legacy K-ROUTE share and backup formats. Country metadata is centralized in `src/data/countryRegistry.ts`; Japan is registered as coming soon and intentionally returns an empty catalog rather than Korea's destinations. Current active-country catalogs remain available synchronously for global search and deep-link validation.

The in-memory rate limiter has a hard 5,000-address cap and periodic expiry cleanup. This bounds memory on a single process/function instance; it is not a shared distributed quota across serverless instances. For high-traffic production use, enable Vercel Firewall/Rate Limiting or a shared Redis/Upstash limiter.
