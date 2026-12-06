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

## Country maps

The country overview and region-detail map use the same custom SVG vector-map presentation for Korea and Russia. Russia no longer falls back to street-map tiles in either of those exploration stages. Its country outline and 86 administrative areas are loaded through the same-origin `/api/russia-geometry` endpoint, cached at the server/CDN, and drawn in the app's vector atlas. The four curated Russian hubs are joined to Natural Earth administrative areas by ISO 3166-2 codes. The source geography is Natural Earth (1:50m country outline and 1:10m admin-1 divisions), distributed in the public domain; boundaries are generalized for map display, not for legal or cadastral use. The route-planning and place-detail mini-maps remain shared interactive street maps for both countries.

The exploration UI now uses a cinematic night-sky visual system: deep navy ambient layers, translucent window-like panels, soft atmospheric lighting, and restrained icy-blue highlights. The landing portal combines the interactive V.ROUTE globe, six-language selector, destination search, airplane/cloud motifs, and Day Sky / Night Window scene switching. The explore, itinerary, and share workspaces use the same glass surface language while retaining the existing country catalogs and travel workflows.


## Video-reference dashboard and map parity (2026-12-02)

The explore dashboard now follows the uploaded visual reference: warm ivory map surfaces, translucent layered panels, restrained dark pill controls, a soft coral route accent, and pointer-following glass reflections. The map remains the focal surface and the side region cards use the same responsive grid for South Korea and Russia.

Russia's country and region exploration maps use a custom SVG vector rendering path rather than a Russia-only street-tile map. The country overview uses the Russia outline; the regional view uses the selected administrative polygon and the same 360×250 viewBox, visual pin treatment, hover selection, active-place connector, and card flow as South Korea. Russia's active-place connector now follows the selected/hovered SVG pin just like Korea. The route-planner and place-detail street maps remain shared across countries and are not part of the country/region vector atlas.

Russia boundary geometry is requested server-side from PiSpace's Natural Earth GeoJSON download endpoints and cached for 24 hours. The data provider describes the country outline as Natural Earth 1:50m and 86 administrative areas as 1:10m, WGS84, public domain, and generalized for mapping rather than legal/survey use: https://maps.pispace.eu/data/russia/. The map data is not bundled locally, so an upstream outage can temporarily prevent the Russia vector atlas from loading; the UI shows a retry state rather than silently falling back to a different map style.


## Cinematic interface update (2026-12-06)

The current interface refresh is a presentation-layer update inspired by the scroll-led travel storytelling of Sterna and the Night Window card reference. It does not replace the existing travel data model or booking, map, search, itinerary, sharing, calendar-export, and external-link handlers.

- Landing: bilingual/multilingual scene copy, Day Sky / Night Window toggle, flight and cloud motifs, globe selection, country search, and responsive desktop/mobile layouts.
- Destination exploration: dark glass map frames and scene labels for country overview and region detail.
- Journey planner: Boarding Pass-inspired glass surfaces and a Journey Log scene marker.
- Share: ticket-inspired surface treatment and a Boarding Pass scene marker.
- Accessibility: visible keyboard focus styles and reduced-motion handling for relevant effects.

The current cinematic animation layer uses CSS and Motion. It is not a one-to-one reproduction of Sterna's Three.js/WebGL volumetric cloud and camera sequence.

### Philippines integration repair

The Philippines catalog is connected to the country registry, landing globe/map and country picker, global search, header country label, map overview and region geometry, desktop travel guide, and itinerary presets. Eighteen Bohol place IDs that collided with Cebu IDs were changed from the `ph-ceb-*` namespace to `ph-boh-*`. A dedicated data test checks the five region catalogs and 100 place IDs for duplicates.

### Final handoff verification

Run these commands after installing dependencies on a machine with npm registry access:

```bash
npm install
npm test
npm run lint
npm run build
npm run dev
```

In the preparation environment, all 163 TypeScript/TSX source files passed syntax transpilation and `src/index.css` parsed without CSS syntax errors. A fallback Node test run with a temporary React import shim reported 88/98 passing; eight failures are existing travel-guide count assertions (the guide data currently has two entries where those tests expect four or five), and two utility test files could not be resolved by the fallback Node/ts-node ESM runner because the project uses extensionless imports and normally runs tests with `tsx`. The official `npm test`, `npm run lint`, production Vite build, and browser runtime were not verified here because package installation could not reach the npm registry. These checks should be run after `npm install` in a network-enabled development environment.
