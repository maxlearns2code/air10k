import { Check, Copy, CreditCard, Loader2 } from "lucide-react";
import { useState } from "react";

import { EditionCardButton } from "@/components/air10k/EditionCardButton";
import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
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
import { formatEditionNumber } from "@/lib/air10k/rules";
import type { PairDTO } from "@/lib/air10k/types";
import type { DemoUser } from "@/lib/roll-session";
import { cn } from "@/lib/utils";

const SIZES = ["US 7", "US 8", "US 8.5", "US 9", "US 9.5", "US 10", "US 10.5", "US 11", "US 12", "US 13"];
const PRICE_LABEL = "$180";

export function BuyDialog({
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
              <DialogTitle className="display text-3xl">Demo Checkout · {pair.name}</DialogTitle>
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

export function ClaimDialog({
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
                Payment Confirmed · {formatEditionNumber(pair.editionNumber ?? 0)}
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
              transferable authenticity link, ready to pass on if you ever resell the pair.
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

export function ClaimPanel({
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
            {soldOut ? "Drop closed · 0 / 10,000" : `Buy This Edition · ${PRICE_LABEL}`}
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
