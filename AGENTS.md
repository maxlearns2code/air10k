## Air10K project rules
- Rules engine lives in `src/lib/air10k/rules.ts` as pure functions with tests in `src/test/rules.test.ts`; the database functions enforce the same limits atomically. Why: one place to reason about rules, no race on the cap.
- Persistence is local-first in `src/lib/air10k/local-store.ts` (`localStorage` with a deterministic seeded archive for SSR hydration safety). Why: zero-ops portfolio demo with no external database.
- Palette colours are append-only in `catalog.ts`. Why: a SKU stores each colour's index.
- Silhouette geometry is data in `src/components/silhouettes/defs.ts`; colours are plain SVG attributes, never CSS variables. Why: the edition card serialises the SVG to a PNG.
- Query data is not sent from server to browser: a route that renders loader data passes it as `initialData`. Why: avoids hydration mismatches.
- Studio Views are deterministic inline SVG projections from the stored category, zones and finish; never call an image model or depend on stored image URLs. Why: four views must appear immediately and stay consistent with each locked edition.
