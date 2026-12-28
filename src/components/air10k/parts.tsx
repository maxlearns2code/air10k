import { useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import { useEffect, useState } from "react";

import {
  EDITION_CAP,
  STATUS_LABEL,
  colourAt,
  getCategory,
  getFinish,
  type Status,
} from "@/lib/air10k/catalog";
import { statsQuery } from "@/lib/air10k/queries";
import type { Edition } from "@/lib/air10k/rules";
import { cn } from "@/lib/utils";

const fmt = (n: number) => n.toLocaleString("en-US");

export function StatusTag({ status, className }: { status: Status; className?: string }) {
  return (
    <span
      className={cn(
        "label inline-flex items-center border px-2 py-1",
        status === "bought" && "border-foreground bg-foreground text-background",
        status === "approved" && "border-foreground",
        status === "flagged" && "border-varsity text-varsity",
        status === "draft" && "border-hairline text-muted-foreground",
        className,
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Live count of remaining pairs, e.g. 9,987 / 10,000. */
export function Countdown({ className }: { className?: string }) {
  const { data } = useQuery(statsQuery);
  // The number is only known in the browser, so the first paint matches the server's.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <span className={cn("tabular-nums", className)} data-testid="countdown">
      {ready && data ? fmt(data.remaining) : "—"} / {fmt(EDITION_CAP)}
    </span>
  );
}

/** Read-only spec table of what was rolled. Plain content: no inputs, no handlers. */
export function ZoneSpecReadout({
  edition,
  differing,
  finishDiffers,
  className,
}: {
  edition: Edition;
  differing?: number[] | undefined;
  finishDiffers?: boolean | undefined;
  className?: string | undefined;
}) {
  const category = getCategory(edition.category);
  return (
    <table className={cn("w-full border-collapse border-t border-foreground", className)} data-testid="spec-readout">
      <caption className="sr-only">Zone spec for this edition, locked</caption>
      <tbody>
        {category.zoneLabels.map((label, i) => {
          const colour = colourAt(edition.zones[i] ?? 1);
          const differs = differing?.includes(i) ?? false;
          return (
            <tr key={label} className="border-b border-hairline">
              <td className="label w-8 py-2.5 text-muted-foreground">{String(i + 1).padStart(2, "0")}</td>
              <th scope="row" className="label py-2.5 pr-2 text-left font-medium">
                {label}
              </th>
              <td className="py-2.5">
                <span className="spec flex items-center gap-2">
                  <span className="size-4 shrink-0 border border-foreground" style={{ backgroundColor: colour.hex }} />
                  {colour.name}
                  {differs && <span className="label text-varsity">Differs</span>}
                </span>
              </td>
              <td className="py-2.5 text-right">
                <Lock className="ml-auto size-3 text-muted-foreground" aria-label="Locked" />
              </td>
            </tr>
          );
        })}
        <tr className="border-b border-foreground">
          <td className="label py-2.5 text-muted-foreground">F</td>
          <th scope="row" className="label py-2.5 pr-2 text-left font-medium">
            Finish
          </th>
          <td className="py-2.5">
            <span className="spec flex items-center gap-2">
              {getFinish(edition.finish).name}
              {finishDiffers && <span className="label text-varsity">Differs</span>}
            </span>
          </td>
          <td className="py-2.5 text-right">
            <Lock className="ml-auto size-3 text-muted-foreground" aria-label="Locked" />
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <p className="label flex items-center gap-3 text-muted-foreground">
      <span className="text-varsity">{index}</span>
      <span className="h-px w-8 bg-foreground" />
      {children}
    </p>
  );
}
