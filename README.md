# V.ROUTE

V.ROUTE is a multilingual travel discovery and itinerary planner. It includes country and city exploration, place search, itinerary building, route optimisation, calendar export, and shareable travel plans.

## Local development

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

The development server starts through `tsx server.ts` and uses Vite for the React client.

## Validation and production build

```bash
npm test
npm run lint
npm run build
npm run preview
```

`npm run build` creates the deployable client bundle in `dist/`. The existing Vercel configuration and server/API routes are retained.

## Environment variables

Copy `.env.example` to `.env.local` and fill only the environment variables required by the services you enable. Never commit `.env`, `.env.local`, API tokens, private keys, or credentials. `.gitignore` excludes local environment files, build outputs, and AI Studio temporary artifacts.

## GitHub update

When updating an existing repository, copy the contents of this project directory into the root of the existing repository. Keep the existing `.git` directory. Do not upload `node_modules/`, `dist/`, `dev-dist/`, `.aistudio/`, or local `.env` files. Review the changed-file list before committing and pushing.

## Design implementation

The landing experience is composed as three distinct, vertically scrollable chapters:

1. **Departure** — a full-viewport aircraft-and-cloud hero with a dedicated generated flight image, day/night scene control, pointer response, and a scroll-to-destinations action.
2. **Destination Atlas** — a wide two-column exploration cockpit: multilingual search and story copy on the left, a larger interactive dark globe/flat map on the right, and a separate country selector panel. The existing country selection callbacks are retained.
3. **Night Window** — a separate dark window-seat scene with a night skyline, moonlight, glass reflections, and a route-entry action.

The post-landing application also uses the cinematic dark material system for the existing explore, place detail, itinerary, and share surfaces. The rework changes the presentation layer; it does not replace the country catalogue, place data, search algorithms, itinerary state, route optimisation, calendar export, or share handlers.

## Countries and data

Country data and the country registry remain the source of truth. The Philippines repair includes country entry wiring, search/overview integration, unique Bohol place IDs, and country data tests. Run the test commands above after installing dependencies to validate the complete project in the target environment.
