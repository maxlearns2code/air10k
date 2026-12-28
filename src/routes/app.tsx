import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Check, Copy, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CompareView } from "@/components/air10k/CompareView";
import { EditionCardButton } from "@/components/air10k/EditionCardButton";
import { Countdown, SectionLabel, StatusTag, ZoneSpecReadout } from "@/components/air10k/parts";
import { StudioViews } from "@/components/air10k/StudioViews";
import { Silhouette } from "@/components/silhouettes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  CATEGORIES,
  getCategory,
  isCategoryKey,
  type CategoryKey,
} from "@/lib/air10k/catalog";
import { sessionQuery, statsQuery } from "@/lib/air10k/queries";
import { formatEditionNumber } from "@/lib/air10k/rules";
import type { PairDTO, SessionState } from "@/lib/air10k/types";
import { claimEditionFn, rollEditionFn } from "@/lib/air10k.functions";
import { rememberOwnerKey, useOwnerKeys, useRollSession } from "@/lib/roll-session";
import { cn } from "@/lib/utils";

const TITLE = "The Drop — Air10K";
const DESCRIPTION =
  "Pick a silhouette and roll your edition. Unlimited rolls, one locked shoe each time, claim before the 10,000 cap hits zero.";

export const Route = createFileRoute("/app")({
  validateSearch: (search: Record<string, unknown>): { category?: CategoryKey } => {
    const category = search["category"];
    return isCategoryKey(category) ? { category } : {};
  },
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
  component: Drop,
});

const PAGE = 20;

const CLAIM_REFUSAL: Record<string, string> = {
  not_yours: "This edition was rolled in another session.",
  already_claimed: "This edition is already claimed.",
  not_approved: "This edition is still awaiting approval.",
  sold_out: "All 10,000 pairs are claimed. The drop is closed.",
};

function Drop() {
  const { category: searchCategory } = Route.useSearch();
  const category = searchCategory ?? "aj1";
  const sessionId = useRollSession();
  const queryClient = useQueryClient();
  const [limit, setLimit] = useState(PAGE);
  const session = useQuery({ ...sessionQuery(sessionId ?? "", limit), enabled: sessionId !== null });
  const stats = useQuery(statsQuery);
  const pairs = session.data?.pairs ?? [];
  const total = session.data?.total ?? 0;
  const ownerKeys = useOwnerKeys();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const inCategory = pairs.filter((p) => p.category === category);
  const selected = pairs.find((p) => p.id === selectedId && p.category === category) ?? inCategory[0] ?? null;

  const roll = useServerFn(rollEditionFn);
  const rollMutation = useMutation({
    mutationFn: () => {
      if (!sessionId) throw new Error("Session not ready");
      return roll({ data: { sessionId, category } });
    },
    onSuccess: (result) => {
      if (!sessionId) return;
      if (result.ok) {
        queryClient.setQueryData<SessionState>(sessionQuery(sessionId, limit).queryKey, (old) => ({
          pairs: [result.pair, ...(old?.pairs ?? []).filter((p) => p.id !== result.pair.id)],
          total: (old?.total ?? 0) + 1,
        }));
        setSelectedId(result.pair.id);
        setHighlightedId(result.pair.id);
      } else {
        toast("That roll matched an edition that already exists. Roll again.");
      }
    },
    onError: () => toast("The roll did not go through. Try again."),
  });

  const claim = useServerFn(claimEditionFn);
  const claimMutation = useMutation({
    mutationFn: (pairId: string) => {
      if (!sessionId) throw new Error("Session not ready");
      return claim({ data: { sessionId, pairId } });
    },
    onSuccess: (result) => {
      if (result.ok && result.pair.editionNumber !== null) {
        rememberOwnerKey(result.pair.editionNumber, result.ownerKey);
        toast(`Claimed. You hold ${formatEditionNumber(result.pair.editionNumber)} / 10,000.`);
      } else if (!result.ok) {
        toast(CLAIM_REFUSAL[result.reason] ?? "This edition could not be claimed.");
      }
      void queryClient.invalidateQueries({ queryKey: ["air10k"] });
    },
    onError: () => toast("The claim did not go through. Nothing was claimed — try again."),
  });

  const compared = compareIds.flatMap((id) => pairs.find((p) => p.id === id) ?? []);
  const toggleCompare = (id: string) =>
    setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids.slice(-1), id]));

  const soldOut = stats.data?.remaining === 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel index="Customer side">Drop &amp; Claim</SectionLabel>
          <h1 className="display mt-4 text-6xl sm:text-7xl">The Drop</h1>
        </div>
        <p className="label text-right text-muted-foreground">
          Pairs remaining
          <br />
          <Countdown className="display text-3xl text-foreground" />
        </p>
      </div>

      {/* Category: the only choice */}
      <nav className="mt-8 grid grid-cols-2 border border-foreground sm:grid-cols-5" aria-label="Silhouette">
        {CATEGORIES.map((c) => (
          <Link
            key={c.key}
            to="/app"
            search={{ category: c.key }}
            aria-current={c.key === category ? "page" : undefined}
            className={cn(
              "-mb-px -mr-px flex flex-col gap-1 border-r border-b border-foreground px-3 py-3 last:col-span-2 sm:last:col-span-1",
              c.key === category ? "bg-foreground text-background" : "hover:bg-secondary",
            )}
          >
            <span className="label opacity-70">Category {c.index}</span>
            <span className="display text-xl sm:text-2xl">{c.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Preview */}
        <section className="min-w-0 border border-foreground" aria-label="Edition preview">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground px-4 py-2">
            <span className="label">{getCategory(category).name} — locked silhouette</span>
            {selected ? <StatusTag status={selected.status} /> : <span className="label text-muted-foreground">No edition yet</span>}
          </div>
          <div className="px-4 py-6 sm:px-10">
            <Silhouette
              category={category}
              zones={selected?.zones}
              className="w-full"
              title={selected ? selected.name : `${getCategory(category).name} wireframe`}
            />
          </div>
          <div className="border-t border-foreground px-4 py-4">
            {selected ? (
              <>
                <p className="label text-muted-foreground" data-testid="sku">
                  SKU {selected.comboId}
                  {selected.editionNumber !== null && ` — ${formatEditionNumber(selected.editionNumber)} / 10,000`}
                </p>
                <h2 className="display mt-2 text-4xl sm:text-5xl" data-testid="edition-name">
                  {selected.name}
                </h2>
                <p className="mt-2 max-w-xl text-sm sm:text-base">{selected.story}</p>
              </>
            ) : (
              <p className="spec text-muted-foreground">
                The shape is fixed. Roll to see which edition the engine deals you.
              </p>
            )}
          </div>
        </section>

        {/* Roll + spec */}
        <div className="flex min-w-0 flex-col gap-6">
          <ClaimPanel
            key={selected?.id ?? "no-edition"}
            pair={selected}
            ownerKey={selected?.editionNumber != null ? ownerKeys[String(selected.editionNumber)] : undefined}
            soldOut={soldOut}
            pending={claimMutation.isPending}
            highlight={selected !== null && highlightedId === selected.id}
            onHighlightEnd={() => setHighlightedId(null)}
            onClaim={() => { if (selected) claimMutation.mutate(selected.id); }}
          />
          <section className="border border-foreground p-4" aria-label="Generate">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                variant="varsity"
                className="grow sm:grow-0"
                disabled={!sessionId || rollMutation.isPending}
                onClick={() => rollMutation.mutate()}
              >
                {rollMutation.isPending && <Loader2 className="animate-spin" />}
                {rollMutation.isPending ? "Rolling…" : "Generate Edition"}
              </Button>
              <p className="label text-muted-foreground" data-testid="rolled-count">
                Unlimited rolls — {total} rolled
              </p>
            </div>
            <ol className="mt-4 grid grid-cols-3 border-t border-hairline pt-3">
              {[
                ["Rules", "Colourway, checks, SKU, name"],
                ["Studio Views", "Four angles, instantly"],
                ["Human gate", "Nike approval"],
              ].map(([title, text], i) => (
                <li key={title} className="pr-2">
                  <p className="label text-muted-foreground">0{i + 1}</p>
                  <p className="label mt-1">{title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </section>

          {selected && (
            <section aria-label="Zone spec">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="label">Zone Spec Readout</h2>
                <span className="label text-muted-foreground">Rolled — not editable</span>
              </div>
              <ZoneSpecReadout edition={selected} />
            </section>
          )}
        </div>
      </div>

      {selected && (
        <div className="mt-6">
          <StudioViews pair={selected} />
        </div>
      )}

      {/* My editions */}
      <section className="mt-12" aria-label="My editions">
        <div className="flex items-end justify-between gap-4 border-b border-foreground pb-3">
          <h2 className="display text-4xl">My editions</h2>
          <p className="label text-muted-foreground">
            {total} rolled — newest first — pick two to compare
          </p>
        </div>
        {pairs.length === 0 ? (
          <p className="spec mt-6 text-muted-foreground">Nothing rolled yet. Your editions will line up here.</p>
        ) : (
          <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {pairs.map((pair) => (
              <li key={pair.id} className={cn("border", selected?.id === pair.id ? "border-foreground" : "border-hairline")}>
                <Link
                  to="/app"
                  search={{ category: pair.category }}
                  onClick={() => setSelectedId(pair.id)}
                  className="block p-3"
                >
                  <Silhouette category={pair.category} zones={pair.zones} className="w-full" title={pair.name} />
                  <p className="label mt-2 text-muted-foreground">{getCategory(pair.category).name}</p>
                  <p className="display truncate text-xl">{pair.name}</p>
                </Link>
                <div className="flex items-center justify-between gap-2 border-t border-hairline px-3 py-2">
                  <StatusTag status={pair.status} />
                  <Button
                    size="xs"
                    variant={compareIds.includes(pair.id) ? "default" : "outline"}
                    onClick={() => toggleCompare(pair.id)}
                    aria-pressed={compareIds.includes(pair.id)}
                  >
                    {compareIds.includes(pair.id) && <Check />} Compare
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {pairs.length < total && (
          <Button variant="outline" className="mt-6" onClick={() => setLimit((l) => Math.min(200, l + PAGE))}>
            Show more
          </Button>
        )}
      </section>

      {compared.length === 2 && compared[0] && compared[1] && (
        <div className="mt-8">
          <CompareView a={compared[0]} b={compared[1]} />
        </div>
      )}
    </main>
  );
}

function ClaimPanel({
  pair,
  ownerKey,
  soldOut,
  pending,
  highlight,
  onHighlightEnd,
  onClaim,
}: {
  pair: PairDTO | null;
  ownerKey: string | undefined;
  soldOut: boolean;
  pending: boolean;
  highlight: boolean;
  onHighlightEnd: () => void;
  onClaim: () => void;
}) {
  const [copied, setCopied] = useState(false);
  if (!pair) {
    return (
      <section className="flex flex-col gap-4 border border-foreground p-4" aria-label="Claim" data-testid="claim-card">
        <div>
          <h2 className="label">Claim</h2>
          <p className="mt-2 text-sm">Generate an edition first. Claim one complete, locked pair after Nike approval.</p>
        </div>
        <Button size="lg" variant="outline" disabled>No edition to claim</Button>
        <Button variant="outline" disabled>Download Edition Card (PNG)</Button>
        <p className="label text-muted-foreground">Unlocks when this edition is claimed</p>
      </section>
    );
  }
  const claimed = pair.status === "bought" && pair.editionNumber !== null;
  const ownerUrl =
    claimed && ownerKey ? `${window.location.origin}/edition/${pair.editionNumber}?key=${ownerKey}` : null;

  return (
    <section
      className={cn("flex flex-col gap-4 border border-foreground p-4", highlight && "claim-highlight")}
      aria-label="Claim"
      data-testid="claim-card"
      data-highlight={highlight}
      onAnimationEnd={onHighlightEnd}
    >
      <div>
        <h2 className="label">Claim</h2>
        {claimed ? (
          <p className="display mt-2 text-4xl" data-testid="claimed-number">
            {formatEditionNumber(pair.editionNumber ?? 0)} <span className="text-xl text-muted-foreground">/ 10,000</span>
          </p>
        ) : pair.status === "approved" ? (
          <p className="mt-2 text-sm">Approved. One complete, locked edition — claim it before the cap hits zero.</p>
        ) : (
          <p className="mt-2 text-sm">
            {pair.status === "flagged"
              ? "Flagged in review. It can be claimed once it is approved."
              : "In review. It can be claimed once Nike approves it."}
          </p>
        )}
      </div>

      {!claimed &&
        (pair.status === "approved" ? (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="lg" disabled={pending || soldOut}>
                {pending && <Loader2 className="animate-spin" />}
                {soldOut ? "Drop closed — 0 / 10,000" : "Claim This Edition"}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-none border-foreground">
              <AlertDialogHeader>
                <AlertDialogTitle className="display text-3xl">Claim {pair.name}?</AlertDialogTitle>
                <AlertDialogDescription>
                  This marks one pair as Bought / Claimed and takes 1 from the 10,000. It cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="rounded-none">Not yet</AlertDialogCancel>
                <AlertDialogAction className="rounded-none" onClick={onClaim}>
                  Confirm claim
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button size="lg" variant="outline" disabled>
            Awaiting approval
          </Button>
        ))}

      <EditionCardButton pair={pair} caption="Edition certificate" />

      {claimed && (
        <div className="border-t border-hairline pt-4">
          <h3 className="label">Private owner link</h3>
          {ownerUrl ? (
            <>
              <p className="spec mt-2 break-all border border-hairline bg-secondary p-2" data-testid="owner-link">
                {ownerUrl}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    void navigator.clipboard.writeText(ownerUrl).then(() => {
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2_000);
                    });
                  }}
                >
                  {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy link"}
                </Button>
                <Button size="sm" variant="outline" asChild>
                  <a href={ownerUrl}>Open owner page</a>
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Keep it private: whoever holds this link holds the pair. It cannot be recovered if lost.
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">
              The owner link was shown when this pair was claimed and is not stored on this device.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
