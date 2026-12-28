import { createFileRoute } from "@tanstack/react-router";

import { readExport } from "@/lib/air10k.server";

// The archive's "Export Approved / Bought (JSON)" link. The archive is open in this
// prototype, so this returns only what the archive page already shows: approved and
// claimed editions, without session IDs or ownership keys.
export const Route = createFileRoute("/api/archive-export")({
  server: {
    handlers: {
      GET: async () => {
        const editions = await readExport();
        const body = JSON.stringify(
          { exportedAt: new Date().toISOString(), count: editions.length, editions },
          null,
          2,
        );
        return new Response(body, {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Content-Disposition": 'attachment; filename="air10k-approved-bought.json"',
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
