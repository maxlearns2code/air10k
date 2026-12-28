<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Air10K project rules
- Rules engine lives in `src/lib/air10k/rules.ts` as pure functions with tests in `src/test/rules.test.ts`; the database functions enforce the same limits atomically. Why: one place to reason about rules, no race on the cap.
- Tables are closed to the browser (RLS on, no policies); all reads and writes go through server functions in `src/lib/air10k.functions.ts` using the admin client in `air10k.server.ts`. Why: no sign-in, so the server must decide what each caller sees.
- Palette colours are append-only in `catalog.ts`. Why: a SKU stores each colour's index.
- Silhouette geometry is data in `src/components/silhouettes/defs.ts`; colours are plain SVG attributes, never CSS variables. Why: the edition card serialises the SVG to a PNG.
- Query data is not sent from server to browser: a route that renders loader data passes it as `initialData`. Why: avoids hydration mismatches.
- Studio Views are deterministic inline SVG projections from the stored category, zones and finish; never call an image model or depend on stored image URLs. Why: four views must appear immediately and stay consistent with each locked edition.
