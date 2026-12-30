import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Countdown, SectionLabel, ZoneSpecReadout } from "@/components/air10k/parts";
import { StudioViews } from "@/components/air10k/StudioViews";
import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  CATEGORIES,
  PALETTE,
  colourAt,
  getCategory,
  getFinish,
  isCategoryKey,
  type CategoryKey,
} from "@/lib/air10k/catalog";
import { archiveQuery } from "@/lib/air10k/queries";
import { COMBOS_PER_SILHOUETTE, COMBOS_TOTAL, formatEditionNumber, readinessNotes } from "@/lib/air10k/rules";
import type { ArchivePairDTO } from "@/lib/air10k/types";
import { cn } from "@/lib/utils";

const TITLE = "The Collection | Air10K";
const DESCRIPTION =
  "Every bought Air10K edition across the 10,000-pair collection, filterable by silhouette.";

interface ArchiveSearch {
  category?: CategoryKey;
  view?: "table";
  page?: number;
}

export const Route = createFileRoute("/archive")({
  validateSearch: (search: Record<string, unknown>): ArchiveSearch => {
    const out: ArchiveSearch = {};
    const category = search["category"];
    if (isCategoryKey(category)) out.category = category;
    if (search["view"] === "table") out.view = "table";
    const page = Number(search["page"]);
    if (Number.isInteger(page) && page > 1) out.page = page;
    return out;
  },
  loaderDeps: ({ search }) => ({ category: search.category, status: "bought" as const, page: search.page ?? 1 }),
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
  patch: { category?: CategoryKey | null; view?: "table" | null; page?: number | null },
): ArchiveSearch {
  const out: ArchiveSearch = {};
  const category = patch.category === undefined ? current.category : patch.category;
  const view = patch.view === undefined ? current.view : patch.view;
  const page = patch.page === undefined ? current.page : patch.page;
  if (category) out.category = category;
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
    ...archiveQuery({ category: search.category, status: "bought", page }),
    initialData: Route.useLoaderData(),
  });
  const [openId, setOpenId] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [buyerEmail, setBuyerEmail] = useState("");
  const [offerNote, setOfferNote] = useState("");
  const open = data.pairs.find((p) => p.id === openId) ?? null;

  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  const chip = (active: boolean) =>
    cn("label border px-3 py-2", active ? "border-foreground bg-foreground text-background" : "border-hairline hover:border-foreground");

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div>
        <SectionLabel index="Nike side">10,000 Edition Collection</SectionLabel>
        <h1 className="display mt-4 text-6xl sm:text-7xl">The Collection</h1>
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

      {/* Silhouette filter */}
      <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter by silhouette">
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
          No bought editions match yet. Buy a pair in The Studio to add it to the collection.
        </p>
      ) : search.view === "table" ? (
        <div className="mt-4 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-foreground">
                {["", "Edition", "SKU", "Zones", "Finish", "No.", ""].map((h, i) => (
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
              <button type="button" className="block w-full p-3 text-left" onClick={() => setOpenId(pair.id)}>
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
              </button>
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

      <Dialog
        open={open !== null}
        onOpenChange={(o) => {
          if (!o) {
            setOpenId(null);
            setContactOpen(false);
            setInquirySent(false);
            setOfferNote("");
          }
        }}
      >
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
                <span className="label text-varsity">
                  {open.editionNumber !== null ? `${formatEditionNumber(open.editionNumber)} / 10,000` : "Bought"}
                </span>
                <span className="label text-muted-foreground">Bought {date(open.paidAt ?? open.createdAt)}</span>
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
              <StudioViews pair={open} />

              <section className="border border-foreground p-4" aria-label="Second-hand inquiry">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="label flex items-center gap-1.5">
                      <ShieldCheck className="size-3.5 text-varsity" /> Second-Hand Resale via Nike
                    </h3>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Interested in buying this pair second-hand? Nike forwards your request privately
                      without sharing the owner&apos;s personal email.
                    </p>
                  </div>
                  {!contactOpen && !inquirySent && (
                    <Button size="sm" variant="varsity" onClick={() => setContactOpen(true)}>
                      <Mail /> Contact Owner via Nike
                    </Button>
                  )}
                </div>

                {inquirySent && (
                  <p className="mt-3 border border-hairline bg-secondary p-3 text-xs">
                    Request sent to Nike Concierge for{" "}
                    <span className="font-medium">
                      {open.editionNumber !== null ? formatEditionNumber(open.editionNumber) : open.name}
                    </span>
                    . If the current owner accepts, Nike will connect the transfer securely.
                  </p>
                )}

                {contactOpen && !inquirySent && (
                  <form
                    className="mt-4 space-y-3 border-t border-hairline pt-3"
                    onSubmit={(e) => {
                      e.preventDefault();
                      setInquirySent(true);
                      setContactOpen(false);
                      toast("Second-hand inquiry sent via Nike Concierge.");
                    }}
                  >
                    <div className="space-y-1">
                      <Label htmlFor="resale-email" className="label">Your email (kept private by Nike)</Label>
                      <Input
                        id="resale-email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={buyerEmail}
                        onChange={(e) => setBuyerEmail(e.target.value)}
                        className="rounded-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="resale-note" className="label">Message / Offer (optional)</Label>
                      <Input
                        id="resale-note"
                        placeholder="Interested in buying this edition..."
                        value={offerNote}
                        onChange={(e) => setOfferNote(e.target.value)}
                        className="rounded-none"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button type="button" size="sm" variant="outline" onClick={() => setContactOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" size="sm" variant="varsity">
                        Send via Nike
                      </Button>
                    </div>
                  </form>
                )}
              </section>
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
