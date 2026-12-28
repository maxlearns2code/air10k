import { Silhouette } from "@/components/silhouettes";
import { ZONE_COUNT, getCategory } from "@/lib/air10k/catalog";
import { compareEditions } from "@/lib/air10k/rules";
import type { PairDTO } from "@/lib/air10k/types";

import { StatusTag, ZoneSpecReadout } from "./parts";

export function CompareView({ a, b }: { a: PairDTO; b: PairDTO }) {
  const diff = compareEditions(a, b);
  return (
    <section className="border border-foreground" aria-label="Compare editions" data-testid="compare">
      <div className="border-b border-foreground bg-foreground px-4 py-3 text-background">
        <p className="display text-2xl sm:text-3xl" data-testid="compare-count">
          {diff
            ? `${diff.differingZones.length} of ${ZONE_COUNT} zones differ — same locked silhouette`
            : "Two silhouettes, side by side"}
        </p>
        {diff && (
          <p className="label mt-1 opacity-70">
            {diff.finishDiffers ? "Finish differs as well" : "Same finish"}
          </p>
        )}
      </div>
      <div className="grid md:grid-cols-2">
        {[a, b].map((pair, i) => (
          <div key={pair.id} className={i === 0 ? "border-b border-foreground p-4 md:border-r md:border-b-0" : "p-4"}>
            <Silhouette category={pair.category} zones={pair.zones} className="w-full" title={pair.name} />
            <div className="mt-2 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="label text-muted-foreground">{getCategory(pair.category).name}</p>
                <p className="display truncate text-2xl">{pair.name}</p>
              </div>
              <StatusTag status={pair.status} className="shrink-0" />
            </div>
            <ZoneSpecReadout
              edition={pair}
              differing={diff?.differingZones}
              finishDiffers={diff?.finishDiffers}
              className="mt-4"
            />
          </div>
        ))}
      </div>
    </section>
  );
}
