# V.ROUTE

A multilingual South Korea travel map and itinerary planner with a Clear Liquid Glass interface.

## Run locally

Prerequisite: Node.js 22 or later.

```bash
npm install
npm run dev
```

## Project checks

```bash
npm test
npm run lint
npm run build
```

Set `GEMINI_API_KEY` in `.env.local` to enable the server-side AI itinerary endpoint. The app's existing local planner data and legacy K-ROUTE share/backup formats remain supported.
