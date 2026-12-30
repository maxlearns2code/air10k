import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EditionCardButton } from "@/components/air10k/EditionCardButton";
import { Countdown, SectionLabel, StatusTag, ZoneSpecReadout } from "@/components/air10k/parts";
import { StudioViews } from "@/components/air10k/StudioViews";
import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  CATEGORIES,
  PALETTE,
  STATUSES,
  STATUS_LABEL,
  colourAt,
  getCategory,
  getFinish,
  isCategoryKey,
  type CategoryKey,
  type Status,
} from "@/lib/air10k/catalog";
import { archiveQuery } from "@/lib/air10k/queries";
import { COMBOS_PER_SILHOUETTE, COMBOS_TOTAL, TAGGABLE, canTag, formatEditionNumber, readinessNotes } from "@/lib/air10k/rules";
import type { ArchivePairDTO } from "@/lib/air10k/types";
import { readExport, tagPair } from "@/lib/air10k/local-store";
import { resetRollSession } from "@/lib/roll-session";
import { cn } from "@/lib/utils";

const TITLE = "The Collection | Air10K";
const DESCRIPTION =
  "Nike's full collection view: every rolled edition, filterable by silhouette and status, with approval tags and structured export.";

interface ArchiveSearch {
  category?: CategoryKey;
  status?: Status;
  view?: "table";
  page?: number;
}

export const Route = createFileRoute("/archive")({
  validateSearch: (search: Record<string, unknown>): ArchiveSearch => {
    const out: ArchiveSearch = {};
    const category = search["category"];
    if (isCategoryKey(category)) out.category = category;
    const status = STATUSES.find((s) => s === search["status"]);
    if (status) out.status = status;
    if (search["view"] === "table") out.view = "table";
    const page = Number(search["page"]);
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  loaderDeps: ({ search }) => ({ category: search.category, status: search.status, page: search.page ?? 1 }),
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(archiveQuery(deps)),
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Archive,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="spec p-8">
      The archive could not load: {error instanceof Error ? error.message : "unknown error"}
    </p>
  ),
  notFoundComponent: () => <p className="spec p-8">Not found.</p>,
});

/** Next URL state: a null value clears that filter; other values are kept. */
function nextSearch(
  current: ArchiveSearch,
  patch: { category?: CategoryKey | null; status?: Status | null; view?: "table" | null; page?: number | null },
): ArchiveSearch {
  const out: ArchiveSearch = {};
  const category = patch.category === undefined ? current.category : patch.category;
  const status = patch.status === undefined ? current.status : patch.status;
  const view = patch.view === undefined ? current.view : patch.view;
  const page = patch.page === undefined ? current.page : patch.page;
  if (category) out.category = category;
  if (status) out.status = status;
  if (view) out.view = view;
  if (page && page > 1) out.page = page;
  return out;
}

const fmt = (n: number) => n.toLocaleString("en-US");
const date = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

function Archive() {
  const search = Route.useSearch();
  const page = search.page ?? 1;
  const { data } = useQuery({
    ...archiveQuery({ category: search.category, status: search.status, page }),
    initialData: Route.useLoaderData(),
  });
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = data.pairs.find((p) => p.id === openId) ?? null;

  const tagMutation = useMutation({
    mutationFn: async (input: { pairId: string; status: "draft" | "flagged" | "approved" }) =>
      tagPair(input.pairId, input.status),
    onSuccess: (result) => {
      if (!result.ok) toast("That edition is already claimed and can no longer be re-tagged.");
      void queryClient.invalidateQueries({ queryKey: ["air10k"] });
    },
    onError: () => toast("The tag was not saved. Try again."),
  });

  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const chip = (active: boolean) =>
    cn("label border px-3 py-2", active ? "border-foreground bg-foreground text-background" : "border-hairline hover:border-foreground");

  const Tagger = ({ pair }: { pair: ArchivePairDTO }) =>
    pair.status === "bought" ? (
      <StatusTag status="bought" />
    ) : (
      <div className="flex" role="group" aria-label={`Tag ${pair.name}`}>
        {TAGGABLE.map((status) => (
          <button
            key={status}
            type="button"
            disabled={!canTag(pair.status, status) || tagMutation.isPending}
            aria-pressed={pair.status === status}
            onClick={() => {
              if (status !== "bought" && status !== pair.status) tagMutation.mutate({ pairId: pair.id, status });
            }}
            className={cn(
              "label -mr-px border px-2 py-1.5",
              pair.status === status
                ? status === "flagged"
                  ? "z-10 border-varsity bg-varsity text-varsity-foreground"
                  : "z-10 border-foreground bg-foreground text-background"
                : "border-hairline text-muted-foreground hover:border-foreground hover:text-foreground",
            )}
          >
            {STATUS_LABEL[status]}
          </button>
        ))}
      </div>
    );

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel index="Nike side">Archive &amp; Export</SectionLabel>
          <h1 className="display mt-4 text-6xl sm:text-7xl">The Collection</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            size="lg"
            variant="outline"
            onClick={() => {
              resetRollSession();
              void queryClient.invalidateQueries({ queryKey: ["air10k"] });
              toast("Demo state reset to the seeded archive.");
            }}
          >
            Reset Demo
          </Button>
          <Button
            size="lg"
            onClick={() => {
              const rows = readExport();
              const blob = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "air10k-approved-bought.json";
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download /> Export Approved / Bought (JSON)
          </Button>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-1 border border-foreground sm:grid-cols-3">
        <div className="border-b border-foreground p-4 sm:border-r sm:border-b-0">
          <dt className="label text-muted-foreground">Pairs remaining</dt>
          <dd className="display mt-2 text-4xl">
            <Countdown />
          </dd>
        </div>
        <div className="border-b border-foreground p-4 sm:border-r sm:border-b-0">
          <dt className="label text-muted-foreground">Per silhouette · {PALETTE.length} colours × 6 zones × 3 finishes</dt>
          <dd className="display mt-2 text-4xl">{fmt(COMBOS_PER_SILHOUETTE)}</dd>
        </div>
        <div className="p-4">
          <dt className="label text-muted-foreground">Across all 5 categories</dt>
          <dd className="display mt-2 text-4xl">{fmt(COMBOS_TOTAL)}</dd>
        </div>
      </dl>

      {/* Filters */}
      <div className="mt-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by silhouette">
          <span className="label w-20 text-muted-foreground">Silhouette</span>
          <Link to="/archive" search={nextSearch(search, { category: null, page: null })} className={chip(!search.category)}>
            All
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.key}
              to="/archive"
              search={nextSearch(search, { category: c.key, page: null })}
              className={chip(search.category === c.key)}
            >
              {c.name}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
          <span className="label w-20 text-muted-foreground">Status</span>
          <Link to="/archive" search={nextSearch(search, { status: null, page: null })} className={chip(!search.status)}>
            All
          </Link>
          {STATUSES.map((s) => (
            <Link
              key={s}
              to="/archive"
              search={nextSearch(search, { status: s, page: null })}
              className={chip(search.status === s)}
            >
              {STATUS_LABEL[s]}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-b border-foreground pb-3">
        <p className="label" data-testid="archive-count">
          {fmt(data.total)} {data.total === 1 ? "edition" : "editions"}
        </p>
        <div className="flex" role="group" aria-label="View">
          <Link to="/archive" search={nextSearch(search, { view: null })} className={chip(search.view !== "table")}>
            Grid
          </Link>
          <Link to="/archive" search={nextSearch(search, { view: "table" })} className={cn(chip(search.view === "table"), "-ml-px")}>
            Table
          </Link>
        </div>
      </div>

      {data.pairs.length === 0 ? (
        <p className="spec mt-10 text-muted-foreground">
          No editions match. Editions appear here as soon as they are rolled in the drop.
        </p>
      ) : search.view === "table" ? (
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-foreground">
                {["", "Edition", "SKU", "Zones", "Finish", "No.", "Tag", ""].map((h, i) => (
                  <TableHead key={i} className="label text-muted-foreground">
                    {h}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.pairs.map((pair) => (
                <TableRow key={pair.id} className="border-hairline">
                  <TableCell className="w-28">
                    <Silhouette category={pair.category} zones={pair.zones} className="w-28" title={pair.name} />
                  </TableCell>
                  <TableCell>
                    <p className="display text-xl">{pair.name}</p>
                    <p className="label text-muted-foreground">{getCategory(pair.category).name}</p>
                    {pair.buyerName && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Buyer: {pair.buyerName}
                        {pair.size ? ` · ${pair.size}` : ""}
                      </p>
                    )}
                  </TableCell>
                  <TableCell className="spec whitespace-nowrap">{pair.comboId}</TableCell>
                  <TableCell>
                    <Swatches pair={pair} />
                  </TableCell>
                  <TableCell className="spec whitespace-nowrap">{getFinish(pair.finish).name}</TableCell>
                  <TableCell className="spec whitespace-nowrap">
                    {pair.editionNumber !== null ? formatEditionNumber(pair.editionNumber) : "-"}
                  </TableCell>
                  <TableCell>
                    <Tagger pair={pair} />
                  </TableCell>
                  <TableCell>
                    <Button size="xs" variant="outline" onClick={() => setOpenId(pair.id)}>
                      Details
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.pairs.map((pair) => (
            <li key={pair.id} className="flex flex-col border border-foreground" data-testid="archive-card">
              <button type="button" className="block p-3 text-left" onClick={() => setOpenId(pair.id)}>
                <div className="flex items-center justify-between">
                  <span className="label text-muted-foreground">{getCategory(pair.category).name}</span>
                  <span className="label">
                    {pair.editionNumber !== null ? formatEditionNumber(pair.editionNumber) : "Unclaimed"}
                  </span>
                </div>
                <Silhouette category={pair.category} zones={pair.zones} className="my-2 w-full" title={pair.name} />
                <p className="display truncate text-2xl">{pair.name}</p>
                <p className="spec mt-1 text-muted-foreground">{pair.comboId}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <Swatches pair={pair} />
                  <span className="label text-muted-foreground">{getFinish(pair.finish).name}</span>
                </div>
                {pair.buyerName && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Bought by {pair.buyerName}
                    {pair.size ? ` · ${pair.size}` : ""}
                  </p>
                )}
              </button>
              <div className="mt-auto border-t border-foreground p-3">
                <Tagger pair={pair} />
              </div>
            </li>
          ))}
        </ul>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex items-center justify-between border-t border-foreground pt-4" aria-label="Pages">
          {page > 1 ? (
            <Link to="/archive" search={nextSearch(search, { page: page - 1 })} className={chip(false)}>
              Previous
            </Link>
          ) : (
            <span />
          )}
          <span className="label text-muted-foreground">
            Page {page} / {pages}
          </span>
          {page < pages ? (
            <Link to="/archive" search={nextSearch(search, { page: page + 1 })} className={chip(false)}>
              Next
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-none border-foreground">
          {open && (
            <>
              <DialogHeader className="text-left">
                <DialogDescription className="label">
                  {getCategory(open.category).name} · SKU {open.comboId}
                </DialogDescription>
                <DialogTitle className="display text-4xl">{open.name}</DialogTitle>
              </DialogHeader>
              <Silhouette category={open.category} zones={open.zones} className="w-full" title={open.name} />
              <p className="text-sm">{open.story}</p>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Tagger pair={open} />
                <span className="label text-muted-foreground">Rolled {date(open.createdAt)}</span>
              </div>
              <ZoneSpecReadout edition={open} />
              <section>
                <h3 className="label">Physical-readiness notes</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                  {readinessNotes(open).map((note) => (
                    <li key={note}>{note}</li>
                  ))}
                </ul>
              </section>
              <section>
                <h3 className="label">Provenance</h3>
                {open.transfers.length === 0 ? (
                  <p className="spec mt-2 text-muted-foreground">Unclaimed. No owner yet.</p>
                ) : (
                  <ol className="spec mt-2 border-t border-hairline">
                    {open.transfers.map((t) => (
                      <li key={t.ownerNumber} className="flex justify-between border-b border-hairline py-2">
                        <span>
                          Owner #{t.ownerNumber}
                          {t.ownerNumber === open.ownerNumber && <span className="label ml-2 text-varsity">Current</span>}
                        </span>
                        <span className="text-muted-foreground">
                          {t.ownerNumber === 1 ? "Claimed" : "Transferred"} {date(t.at)}
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
              <StudioViews pair={open} />
              <EditionCardButton pair={open} caption="Archival spec & proof record" />
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

function Swatches({ pair }: { pair: ArchivePairDTO }) {
  const labels = getCategory(pair.category).zoneLabels;
  return (
    <span className="flex">
      {pair.zones.map((z, i) => {
        const colour = colourAt(z);
        return (
          <span
            key={i}
            className="-mr-px size-4 border border-foreground"
            style={{ backgroundColor: colour.hex }}
            title={`${labels[i] ?? ""}: ${colour.name}`}
          />
        );
      })}
    </span>
  );
}
