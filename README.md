# Air10K

10,000 sneaker editions across five locked Nike Air silhouettes, rolled by deterministic rules and rendered with immediate SVG Studio Views.

**Live Demo:** [air10k.vercel.app](https://air10k.vercel.app/)

## Overview

Air10K is a multi-page sneaker drop prototype built around a rules-first architecture:

- **The Vision (`/`):** Product presentation explaining flat 2D vector design vs. AI image drift, 1-of-1 SKU uniqueness, and an interactive **Collection Scope Simulator** (`1–5` Air models).
- **The Studio (`/app`):** Choose a silhouette (`Air Jordan 1`, `Air Force 1`, `Air Max 90`, `Air Max 95`, `TN`), roll unique editions, inspect four deterministic SVG Studio Views, compare pairs side by side, complete demo checkout (**Buy**), and **Claim** your numbered certificate.
- **The Collection (`/archive`):** Public showcase of bought editions with silhouette filtering, Grid/Table views, and a **Contact Owner via Nike** inquiry form for second-hand resale without exposing personal emails.
- **My Account (`/account`):** Appears in the header once you buy a pair—manage your demo shopper profile, claim pending purchases, download PNG certificates, access owner links, or log out.
- **Owner Page (`/edition/$number`):** Simulated local ownership certificate, PNG card export, and client-side ownership key rotation for resale.

## Architecture

- **Rules-First Engine:** Pure functions in `src/lib/air10k/rules.ts` (covered by `src/test/rules.test.ts`) enforce contrast rules, adjacent-zone colour rules, deterministic SKUs, names, and stories.
- **Zero-Database Demo:** State persists in browser `localStorage` (`src/lib/air10k/local-store.ts` + `src/test/local-store.test.ts`) with a deterministic seeded archive for SSR hydration safety.
- **Deterministic SVG Rendering:** Five silhouettes and four Studio View angles render directly from stored zones and finishes with no external image generation.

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
- `npm run test` — run Vitest unit and routing tests (29 tests)
- `npm run lint` — run ESLint

## Stack

- **Framework:** TanStack Start + TanStack Router + TanStack Query
- **UI:** React 19 + Tailwind CSS v4 + Radix UI + Lucide icons
- **Testing:** Vitest + Testing Library
- **Hosting:** Vercel (Nitro)
