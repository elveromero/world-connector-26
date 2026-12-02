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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Keep account identity in the single root AuthProvider and private conversation pages under the authenticated layout; server endpoints independently verify ownership because page guards do not protect data.
- Persist compatible UI message parts per route-derived thread ID; send the complete ordered history to the model and save completed assistant messages once because context and separation must survive reloads.
- Use the official OpenRouter SDK only server-side and adapt text streams to the existing typed NDJSON contract; revalidate the live free catalog before every inference and disable paid routing and retries to prevent hidden costs. Preserve historic citations, but do not fabricate web-search results on the text-only connection.
- Keep institutional content and assistant policy separate from transport. A future RAG adapter must retrieve authorized documents and provide citation metadata before any internally verified answer; no corpus is currently loaded.
- Keep colors, type and reusable layouts in global semantic design tokens; AI Elements owns chat primitives while local CSS supplies the institutional visual system.
- Exclude integration-managed and model-generated declarations from application lint formatting rules because these files cannot be manually rewritten; keep all authored application code covered.
