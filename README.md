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

`npm run build` creates the deployable client bundle in `dist/`. The existing Vercel configuration is retained in this repository.

## Environment variables

Copy `.env.example` to `.env.local` and fill only the environment variables required by the services you enable. Never commit `.env`, `.env.local`, API tokens, private keys, or credentials. `.gitignore` excludes local environment files by default.

## GitHub update

When updating an existing repository, copy the contents of this project directory into the root of the existing repository. Do not upload `node_modules/`, `dist/`, or local `.env` files. Keep the existing repository's visibility and branch settings unchanged. Review the changed-file list before committing and pushing.

## Product and design notes

The presentation layer has been redesigned around a cinematic travel narrative:

- Departure: full-screen sky, aircraft silhouette, layered clouds, flight path, pointer parallax, and a day/night atmosphere switch.
- Destination Atlas: interactive country globe and flat-map picker, multilingual search, country selector, and existing country entry handlers.
- Night Window: a dedicated night-city/window scene that continues into the destination experience.
- Explore: destination atlas and city/place details use a dark, framed map/window visual language.
- Journey: itinerary editor is styled as a journey log and boarding pass.
- Share: route sharing and curated travel routes use a ticket-like presentation.

The redesign is implemented in the existing React components and CSS. The application state, country data, place search, itinerary editing, route optimisation, calendar export, and share handlers remain in the existing feature components.

## Supported countries and data

Country data and the country registry remain the source of truth. The Philippines data repair includes country entry wiring, search/overview integration, and unique Bohol place IDs. Use the existing automated test scripts after installing dependencies to validate the current project.
