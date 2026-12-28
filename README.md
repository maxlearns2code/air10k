# Air10K

10,000 sneaker editions across five locked silhouettes, rolled by deterministic rules and rendered with immediate SVG Studio Views.

**Live Demo:** [air10k.vercel.app](https://air10k.vercel.app/)

## Overview

Air10K is a three-part sneaker drop prototype:

- **`/` (Pitch & Concept):** Explains the 10,000-edition cap, five locked silhouettes, 10-colour palette, and rules-first architecture.
- **`/app` (The Drop):** Roll unique editions, compare pairs side by side, inspect zone specs and four algorithmic SVG Studio Views, and claim approved editions.
- **`/archive` (The Archive):** Filter rolled editions by silhouette and status (`draft`, `flagged`, `approved`, `bought`), tag pairs, export structured JSON client-side, or reset the demo state.
- **`/edition/$number` (Owner Page):** Simulated local ownership certificate, PNG edition card export, and client-side ownership key rotation.

## Architecture

- **Rules-First Engine:** Pure functions in `src/lib/air10k/rules.ts` (covered by `src/test/rules.test.ts`) enforce contrast rules, adjacent-zone colour rules, deterministic SKUs, names, and stories.
- **Zero-Database Demo:** State persists in browser `localStorage` (`src/lib/air10k/local-store.ts`) with a deterministic seeded archive for SSR hydration safety.
- **Deterministic SVG Rendering:** Five silhouettes and four Studio View angles render directly from stored zones and finishes—no external image generation required.

## Development

```sh
git clone https://github.com/maxlearns2code/air10k.git
cd air10k
npm install
npm run dev
```

## Scripts

- `npm run dev` — start the Vite + TanStack Start dev server
- `npm run build` — build for production (Vercel Nitro preset)
- `npm run test` — run Vitest unit and routing tests
- `npm run lint` — run ESLint

## Stack

- **Framework:** TanStack Start + TanStack Router + TanStack Query
- **UI:** React 19 + Tailwind CSS v4 + Radix UI
- **Testing:** Vitest + Testing Library
- **Hosting:** Vercel (Nitro)
