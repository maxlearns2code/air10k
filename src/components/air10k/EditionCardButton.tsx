import { Download, Lock } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Silhouette } from "@/components/silhouettes";
import { Button } from "@/components/ui/button";
import { formatEditionNumber, isCardUnlocked } from "@/lib/air10k/rules";
import type { PairDTO } from "@/lib/air10k/types";
import { deliverFile, renderEditionCard } from "@/lib/edition-card";

/** Locked until the pair is Bought / Claimed; then drawn in the browser and downloaded. */
export function EditionCardButton({ pair, caption }: { pair: PairDTO; caption: string }) {
  const unlocked = isCardUnlocked(pair.status) && pair.claimed && pair.editionNumber !== null;
  const holder = useRef<HTMLDivElement>(null);
  const [card, setCard] = useState<Blob | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!unlocked) return;
    let cancelled = false;
    setCard(null);
    setFailed(false);
    const svg = holder.current?.querySelector("svg");
    if (!svg) return;
    renderEditionCard(pair, svg)
      .then((blob) => {
        if (!cancelled) setCard(blob);
      })
      .catch((error: unknown) => {
        console.error(error);
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [unlocked, pair]);

  if (!unlocked) {
    return (
      <div>
        <Button variant="outline" disabled className="w-full">
          <Lock /> Download Edition Card (PNG)
        </Button>
        <p className="label mt-2 text-muted-foreground">Unlocks when this edition is claimed</p>
      </div>
    );
  }

  const number = pair.editionNumber ?? 0;
  return (
    <div>
      <div ref={holder} className="hidden" aria-hidden>
        <Silhouette category={pair.category} zones={pair.zones} />
      </div>
      <Button
        className="w-full"
        disabled={!card}
        onClick={() => {
          if (card) void deliverFile(card, `air10k-edition-${String(number).padStart(5, "0")}.png`);
        }}
      >
        <Download /> Download Edition Card (PNG)
      </Button>
      <p className="label mt-2 text-muted-foreground">
        {failed ? "The card could not be drawn. Reload to try again." : `${caption} · ${formatEditionNumber(number)}`}
      </p>
    </div>
  );
}
