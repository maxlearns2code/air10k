import { StudioAngle } from "@/components/silhouettes/studio";
import { ANGLES, getCategory, getFinish } from "@/lib/air10k/catalog";
import type { PairDTO } from "@/lib/air10k/types";

/** Four immediate, read-only projections of the same locked edition. */
export function StudioViews({ pair }: { pair: PairDTO }) {
  return (
    <section
      className="self-start border border-foreground"
      aria-label="Studio Views"
      data-testid="studio-views"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-foreground px-4 py-3">
        <h2 className="label">Studio Views</h2>
        <span className="label text-muted-foreground">4 / 4 views — locked edition</span>
      </div>
      <div className="p-4">
        <p className="spec mb-4 text-muted-foreground">
          {getCategory(pair.category).name} — {getFinish(pair.finish).name}
        </p>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {ANGLES.map((angle) => (
            <figure key={angle.key} data-testid={`studio-${angle.key}`}>
              <div className="flex aspect-[5/3] items-center justify-center overflow-hidden border border-hairline bg-secondary p-2">
                <StudioAngle
                  category={pair.category}
                  zones={pair.zones}
                  finish={pair.finish}
                  angle={angle.key}
                  title={`${pair.name}, ${angle.name}`}
                />
              </div>
              <figcaption className="label mt-2 min-h-7 break-words">{angle.name}</figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          Four drawn angles. One colourway, one finish, one complete edition.
        </p>
      </div>
    </section>
  );
}
