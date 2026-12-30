import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Copy, CreditCard, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { CompareView } from "@/components/air10k/CompareView";
import { EditionCardButton } from "@/components/air10k/EditionCardButton";
import { Countdown, SectionLabel, StatusTag, ZoneSpecReadout } from "@/components/air10k/parts";
import { StudioViews } from "@/components/air10k/StudioViews";
import { Silhouette } from "@/components/silhouettes";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { buyForSession, claimPaidEdition, rollForSession } from "@/lib/air10k/local-store";
import {
  rememberOwnerKey,
  saveDemoUser,
  useDemoUser,
  useOwnerKeys,
  useRollSession,
  type DemoUser,
} from "@/lib/roll-session";
import { cn } from "@/lib/utils";

const TITLE = "The Studio — Air10K";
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
const SIZES = ["US 7", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 12", "US 13"];
const PRICE_LABEL = "$180";

const BUY_REFUSAL: Record<string, string> = {
  not_yours: "This edition was rolled in another session.",
  already_claimed: "This edition has already been bought.",
  not_approved: "This edition is flagged or awaiting approval.",
  sold_out: "All 10,000 pairs are claimed. The drop is closed.",
};

const CLAIM_REFUSAL: Record<string, string> = {
  not_yours: "This edition was rolled in another session.",
  not_paid: "Buy this edition first before claiming.",
  already_claimed: "This edition is already claimed.",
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
  const demoUser = useDemoUser();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [buyPair, setBuyPair] = useState<PairDTO | null>(null);
  const [claimPair, setClaimPair] = useState<PairDTO | null>(null);

  const inCategory = pairs.filter((p) => p.category === category);
  const selected = pairs.find((p) => p.id === selectedId && p.category === category) ?? inCategory[0] ?? null;
  const unclaimedPairs = pairs.filter((p) => p.status === "bought" && !p.claimed);

  const rollMutation = useMutation({
    mutationFn: async () => {
      if (!sessionId) throw new Error("Session not ready");
      return rollForSession(sessionId, category);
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
        void queryClient.invalidateQueries({ queryKey: ["air10k", "archive"] });
      } else {
        toast("That roll matched an edition that already exists. Roll again.");
      }
    },
    onError: () => toast("The roll did not go through. Try again."),
  });

  const buyMutation = useMutation({
    mutationFn: async (input: { pairId: string; buyerName: string; buyerEmail: string; size: string }) => {
      if (!sessionId) throw new Error("Session not ready");
      saveDemoUser({ name: input.buyerName, email: input.buyerEmail });
      await new Promise((resolve) => setTimeout(resolve, 450));
      return buyForSession(sessionId, input.pairId, {
        buyerName: input.buyerName,
        size: input.size,
      });
    },
    onSuccess: (result) => {
      if (result.ok && result.pair.editionNumber !== null) {
        toast(`Purchased ${formatEditionNumber(result.pair.editionNumber)} / 10,000 — ready to claim.`);
        setBuyPair(null);
        setClaimPair(result.pair);
      } else if (!result.ok) {
        toast(BUY_REFUSAL[result.reason] ?? "This edition could not be purchased.");
      }
      void queryClient.invalidateQueries({ queryKey: ["air10k"] });
    },
    onError: () => toast("Payment simulation failed. Nothing was charged — try again."),
  });

  const claimMutation = useMutation({
    mutationFn: async (pairId: string) => {
      if (!sessionId) throw new Error("Session not ready");
      return claimPaidEdition(sessionId, pairId);
    },
    onSuccess: (result) => {
      if (result.ok && result.pair.editionNumber !== null) {
        rememberOwnerKey(result.pair.editionNumber, result.ownerKey);
        setClaimPair(null);
        setSelectedId(result.pair.id);
        toast(`Claimed ${formatEditionNumber(result.pair.editionNumber)} — certificate & owner link unlocked.`);
      } else if (!result.ok) {
        toast(CLAIM_REFUSAL[result.reason] ?? "This edition could not be claimed.");
      }
      void queryClient.invalidateQueries({ queryKey: ["air10k"] });
    },
    onError: () => toast("The claim did not go through. Try again."),
  });

  const compared = compareIds.flatMap((id) => pairs.find((p) => p.id === id) ?? []);
  const toggleCompare = (id: string) =>
    setCompareIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids.slice(-1), id]));

  const soldOut = stats.data?.remaining === 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <SectionLabel index="Customer side">Roll · Buy · Claim</SectionLabel>
          <h1 className="display mt-4 text-5xl sm:text-7xl">The Studio</h1>
        </div>
        <p className="label text-left text-muted-foreground sm:text-right">
          Pairs remaining
          <br />
          <Countdown className="display text-2xl text-foreground sm:text-3xl" />
        </p>
      </div>

      {/* Category: 5 equal tabs on mobile and desktop with full model names */}
      <nav
        className="mt-6 grid grid-cols-5 border border-foreground sm:mt-8"
        aria-label="Silhouette"
      >
        {CATEGORIES.map((c) => (
          <Link
            key={c.key}
            to="/app"
            search={{ category: c.key }}
            aria-current={c.key === category ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center justify-center gap-1 border-r border-foreground px-1 py-2 text-center last:border-r-0 sm:items-start sm:px-3 sm:py-3 sm:text-left",
              c.key === category ? "bg-foreground text-background" : "hover:bg-secondary",
            )}
          >
            <span className="label hidden opacity-70 sm:block">Category {c.index}</span>
            <span className="display text-[11px] leading-tight sm:text-xl lg:text-2xl">{c.name}</span>
          </Link>
        ))}
      </nav>

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-6">
        {/* Preview: 2nd on mobile (after Generate), left column on desktop */}
        <section
          className="order-2 min-w-0 border border-foreground lg:order-none lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:self-start"
          aria-label="Edition preview"
        >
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
          {selected && (
            <div className="border-t border-foreground px-4 py-4">
              <p className="label text-muted-foreground" data-testid="sku">
                SKU {selected.comboId}
                {selected.editionNumber !== null && ` — ${formatEditionNumber(selected.editionNumber)} / 10,000`}
              </p>
              <h2 className="display mt-2 text-4xl sm:text-5xl" data-testid="edition-name">
                {selected.name}
              </h2>
              <p className="mt-2 max-w-xl text-sm sm:text-base">{selected.story}</p>
            </div>
          )}
        </section>

        {/* Buy & Claim: 3rd on mobile (after Preview), top-right on desktop */}
        <ClaimPanel
          key={selected?.id ?? "no-edition"}
          className="order-3 lg:order-none lg:col-start-2 lg:row-start-1"
          pair={selected}
          unclaimedPairs={unclaimedPairs}
          ownerKey={selected?.editionNumber != null ? ownerKeys[String(selected.editionNumber)] : undefined}
          soldOut={soldOut}
          claiming={claimMutation.isPending}
          highlight={selected !== null && highlightedId === selected.id}
          onHighlightEnd={() => setHighlightedId(null)}
          onOpenBuy={() => { if (selected) setBuyPair(selected); }}
          onOpenClaim={(pairToClaim) => setClaimPair(pairToClaim)}
          onClaimAll={() => {
            if (!sessionId) return;
            let claimedCount = 0;
            for (const p of unclaimedPairs) {
              const res = claimPaidEdition(sessionId, p.id);
              if (res.ok && res.pair.editionNumber !== null) {
                rememberOwnerKey(res.pair.editionNumber, res.ownerKey);
                claimedCount += 1;
              }
            }
            if (claimedCount > 0) {
              toast(`Claimed ${claimedCount} editions — certificates & owner links unlocked.`);
              void queryClient.invalidateQueries({ queryKey: ["air10k"] });
            }
          }}
        />

        {/* Generate: 1st on mobile (right after filter bar), middle-right on desktop */}
        <section
          className="order-1 border border-foreground p-4 lg:order-none lg:col-start-2 lg:row-start-2"
          aria-label="Generate"
        >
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
            <ol className="mt-4 grid grid-cols-3 gap-3 border-t border-hairline pt-3">
              {[
                ["Roll", "Rules, SKU, 4 views"],
                ["Buy", "Size & checkout"],
                ["Claim", "Certificate & link"],
              ].map(([title, text], i) => (
                <li key={title} className="min-w-0">
                  <p className="label flex items-baseline gap-1.5">
                    <span className="text-varsity">0{i + 1}</span>
                    <span>{title}</span>
                  </p>
                  <p className="mt-1 text-xs leading-snug text-muted-foreground">{text}</p>
                </li>
              ))}
            </ol>
          </section>

        {selected && (
          <section className="order-4 lg:order-none lg:col-start-2 lg:row-start-3" aria-label="Zone spec">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="label">Zone Spec Readout</h2>
              <span className="label text-muted-foreground">Rolled — not editable</span>
            </div>
            <ZoneSpecReadout edition={selected} />
          </section>
        )}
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
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline px-3 py-2">
                  <StatusTag status={pair.status} />
                  <div className="flex items-center gap-1.5">
                    {pair.status === "bought" && !pair.claimed && (
                      <Button size="xs" variant="varsity" onClick={() => setClaimPair(pair)}>
                        Claim
                      </Button>
                    )}
                    <Button
                      size="xs"
                      variant={compareIds.includes(pair.id) ? "default" : "outline"}
                      onClick={() => toggleCompare(pair.id)}
                      aria-pressed={compareIds.includes(pair.id)}
                    >
                      {compareIds.includes(pair.id) && <Check />} Compare
                    </Button>
                  </div>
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

      <BuyDialog
        pair={buyPair}
        demoUser={demoUser}
        buying={buyMutation.isPending}
        onClose={() => setBuyPair(null)}
        onBuy={(checkout) => {
          if (!buyPair) return;
          buyMutation.mutate({ pairId: buyPair.id, ...checkout });
        }}
      />

      <ClaimDialog
        pair={claimPair}
        claiming={claimMutation.isPending}
        onClose={() => setClaimPair(null)}
        onClaim={() => {
          if (claimPair) claimMutation.mutate(claimPair.id);
        }}
      />
    </main>
  );
}

function BuyDialog({
  pair,
  demoUser,
  buying,
  onClose,
  onBuy,
}: {
  pair: PairDTO | null;
  demoUser: DemoUser;
  buying: boolean;
  onClose: () => void;
  onBuy: (checkout: { buyerName: string; buyerEmail: string; size: string }) => void;
}) {
  const [buyerName, setBuyerName] = useState(demoUser.name);
  const [buyerEmail, setBuyerEmail] = useState(demoUser.email);
  const [size, setSize] = useState("US 10");

  return (
    <Dialog
      open={pair !== null}
      onOpenChange={(open) => {
        if (open) {
          setBuyerName(demoUser.name);
          setBuyerEmail(demoUser.email);
        } else {
          onClose();
        }
      }}
    >
      <DialogContent className="rounded-none border-foreground sm:max-w-md">
        {pair && (
          <>
            <DialogHeader>
              <DialogTitle className="display text-3xl">Demo Checkout — {pair.name}</DialogTitle>
              <DialogDescription>
                SKU {pair.comboId} · Simulated payment only (no real charge). Updates the archive immediately.
              </DialogDescription>
            </DialogHeader>

            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                onBuy({ buyerName, buyerEmail, size });
              }}
            >
              <div className="space-y-1.5">
                <Label htmlFor="checkout-size" className="label">Size</Label>
                <select
                  id="checkout-size"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  className="h-9 w-full border border-input bg-background px-3 text-sm"
                >
                  {SIZES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-name" className="label">Demo Shopper Name</Label>
                <Input
                  id="checkout-name"
                  required
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  className="rounded-none"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-email" className="label">Demo Email</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  required
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  className="rounded-none"
                />
              </div>

              <div className="border border-hairline bg-secondary p-3 text-xs">
                <p className="label">Payment Method (Simulated)</p>
                <p className="mt-1 text-muted-foreground">Visa Demo •••• 4242 · Exp 12/29 · Total {PRICE_LABEL}</p>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit" variant="varsity" disabled={buying}>
                  {buying && <Loader2 className="animate-spin" />}
                  {buying ? "Processing payment…" : `Pay ${PRICE_LABEL}`}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ClaimDialog({
  pair,
  claiming,
  onClose,
  onClaim,
}: {
  pair: PairDTO | null;
  claiming: boolean;
  onClose: () => void;
  onClaim: () => void;
}) {
  return (
    <Dialog open={pair !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="rounded-none border-foreground sm:max-w-md">
        {pair && (
          <>
            <DialogHeader>
              <DialogTitle className="display text-3xl">
                Payment Confirmed — {formatEditionNumber(pair.editionNumber ?? 0)}
              </DialogTitle>
              <DialogDescription>
                {pair.name} ({pair.comboId}) · Bought by {pair.buyerName ?? "Demo Shopper"}
                {pair.size ? ` · ${pair.size}` : ""}.
              </DialogDescription>
            </DialogHeader>

            <div className="border border-hairline bg-secondary p-4">
              <Silhouette category={pair.category} zones={pair.zones} className="w-full" title={pair.name} />
            </div>

            <p className="text-sm text-muted-foreground">
              Claim this edition now to unlock your numbered Edition Certificate (PNG) and
              transferable authenticity link—ready to pass on if you ever resell the pair.
            </p>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose}>
                Claim later
              </Button>
              <Button type="button" variant="varsity" disabled={claiming} onClick={onClaim}>
                {claiming && <Loader2 className="animate-spin" />}
                {claiming ? "Claiming…" : "Claim This Edition"}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

function ClaimPanel({
  pair,
  className,
  unclaimedPairs,
  ownerKey,
  soldOut,
  claiming,
  highlight,
  onHighlightEnd,
  onOpenBuy,
  onOpenClaim,
  onClaimAll,
}: {
  pair: PairDTO | null;
  className?: string;
  unclaimedPairs: PairDTO[];
  ownerKey: string | undefined;
  soldOut: boolean;
  claiming: boolean;
  highlight: boolean;
  onHighlightEnd: () => void;
  onOpenBuy: () => void;
  onOpenClaim: (pair: PairDTO) => void;
  onClaimAll: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const UnclaimedQueue = () =>
    unclaimedPairs.length > 0 ? (
      <div className="border-t border-hairline pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="label">Unclaimed purchases ({unclaimedPairs.length})</h3>
          {unclaimedPairs.length > 1 && (
            <Button size="xs" variant="outline" disabled={claiming} onClick={onClaimAll}>
              Claim All ({unclaimedPairs.length})
            </Button>
          )}
        </div>
        <ul className="mt-2 space-y-2">
          {unclaimedPairs.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-2 border border-hairline px-2.5 py-2 text-xs">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {formatEditionNumber(p.editionNumber ?? 0)} · {p.name}
                </p>
                <p className="text-muted-foreground">
                  {p.size ?? "US 10"} · {p.buyerName ?? "Demo Shopper"}
                </p>
              </div>
              <Button size="xs" variant="varsity" onClick={() => onOpenClaim(p)}>
                Claim
              </Button>
            </li>
          ))}
        </ul>
      </div>
    ) : null;

  if (!pair) {
    return (
      <section className={cn("flex flex-col gap-4 border border-foreground p-4", className)} aria-label="Buy and claim" data-testid="claim-card">
        <h2 className="label">Buy &amp; Claim</h2>
        <Button size="lg" variant="outline" disabled>No edition to buy</Button>
        <Button variant="outline" disabled>Download Edition Card (PNG)</Button>
        <p className="label text-muted-foreground">Unlocks after purchase and claim</p>
        <UnclaimedQueue />
      </section>
    );
  }

  const paid = pair.status === "bought" && pair.editionNumber !== null;
  const claimed = paid && pair.claimed;
  const ownerUrl =
    claimed && ownerKey ? `${window.location.origin}/edition/${pair.editionNumber}?key=${ownerKey}` : null;

  return (
    <section
      className={cn("flex flex-col gap-4 border border-foreground p-4", highlight && "claim-highlight", className)}
      aria-label="Buy and claim"
      data-testid="claim-card"
      data-highlight={highlight}
      onAnimationEnd={onHighlightEnd}
    >
      <div>
        <h2 className="label">{claimed ? "Claimed" : paid ? "Purchased" : "Purchase"}</h2>
        {paid ? (
          <>
            <p className="display mt-2 text-4xl" data-testid="claimed-number">
              {formatEditionNumber(pair.editionNumber ?? 0)} <span className="text-xl text-muted-foreground">/ 10,000</span>
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Bought by {pair.buyerName ?? "Demo Shopper"}
              {pair.size ? ` · ${pair.size}` : ""}
              {!claimed ? " · Ready to claim" : ""}
            </p>
          </>
        ) : pair.status === "approved" ? (
          <p className="mt-2 text-sm">
            Ready to buy ({PRICE_LABEL}). Complete demo checkout to reserve your edition number, then claim in the confirmation modal.
          </p>
        ) : (
          <p className="mt-2 text-sm">
            {pair.status === "flagged"
              ? "Flagged in archive review. Unflag or approve it in /archive before buying."
              : "In review. Approve it in /archive before buying."}
          </p>
        )}
      </div>

      {!paid &&
        (pair.status === "approved" ? (
          <Button size="lg" disabled={soldOut} onClick={onOpenBuy}>
            <CreditCard />
            {soldOut ? "Drop closed — 0 / 10,000" : `Buy This Edition — ${PRICE_LABEL}`}
          </Button>
        ) : (
          <Button size="lg" variant="outline" disabled>
            {pair.status === "flagged" ? "Flagged in archive" : "Awaiting approval"}
          </Button>
        ))}

      <EditionCardButton pair={pair} caption="Edition certificate" />

      <UnclaimedQueue />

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
