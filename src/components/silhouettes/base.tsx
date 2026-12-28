import { useId } from "react";

import { PALETTE, type FinishKey, type Zones } from "@/lib/air10k/catalog";
import { cn } from "@/lib/utils";

/**
 * Shared drawing code for the five locked silhouettes. Geometry is fixed data; the only
 * thing an edition changes is the fill of the six zones. Every colour is written as a
 * plain attribute (no CSS variables) so a drawing can be copied onto the edition card.
 */
export const VIEW_BOX = "0 0 800 480";
export const INK = "#0A0A0A";
const PAPER = "#F5F5F5";
const STROKE = 3.5;

/** A zone index (0-5) or "locked" for geometry that never takes an edition colour. */
type ZoneRef = number | "locked";

export type Shape =
  /** Filled panel. */
  | { t: "fill"; d: string; z: ZoneRef }
  /** Outlined strip (laces, loops) drawn along a centre line. */
  | { t: "band"; d: string; z: ZoneRef; w: number }
  /**
   * Locked line. `over` is the zone it sits on, so it stays visible on dark fills.
   * Lines are fine detail and drop out at thumbnail size unless `keep` is set.
   */
  | { t: "line"; d: string; over?: number; dash?: string; w?: number; keep?: boolean }
  | { t: "dots"; pts: [number, number][]; r: number; over: number };

export interface SilhouetteDef {
  /** Outline of the upper: locked. */
  silhouetteOutline: string;
  /** Zone that fills the upper before the panels are drawn. */
  base: number;
  /** Panels and details inside the upper, clipped to the outline. */
  panels: Shape[];
  /** Laces, swoosh and other parts drawn over the outline. */
  overlays: Shape[];
  /** Midsole, outsole and their locked details. */
  sole: Shape[];
}

export interface SilhouetteProps {
  /** The edition's six palette indexes. Omit for the monochrome wireframe. */
  zones?: Zones | undefined;
  className?: string | undefined;
  title?: string | undefined;
  finish?: FinishKey | undefined;
}

function isDark(hex: string) {
  const v = (o: number) => parseInt(hex.slice(o, o + 2), 16);
  return 0.299 * v(1) + 0.587 * v(3) + 0.114 * v(5) < 110;
}

const isDetail = (shape: Shape) => shape.t === "dots" || (shape.t === "line" && !shape.keep);

export function SilhouetteSvg({
  def,
  zones,
  className,
  title,
  finish,
}: SilhouetteProps & { def: SilhouetteDef }) {
  const clipId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const fillOf = (z: ZoneRef) => {
    if (z === "locked") return PAPER;
    if (!zones) return PAPER;
    return PALETTE[zones[z] ?? 1]?.hex ?? PAPER;
  };
  const detailOn = (over: number | undefined) =>
    over !== undefined && isDark(fillOf(over)) ? PAPER : INK;

  const draw = (shape: Shape, key: string) => {
    switch (shape.t) {
      case "fill":
        return (
          <path
            key={key}
            d={shape.d}
            fill={fillOf(shape.z)}
            stroke={INK}
            strokeWidth={STROKE}
            strokeLinejoin="round"
          />
        );
      case "band":
        return (
          <g key={key} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={shape.d} stroke={INK} strokeWidth={shape.w + STROKE * 2} />
            <path d={shape.d} stroke={fillOf(shape.z)} strokeWidth={shape.w} />
          </g>
        );
      case "line":
        return (
          <path
            key={key}
            d={shape.d}
            fill="none"
            stroke={detailOn(shape.over)}
            strokeWidth={shape.w ?? 1.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...(shape.dash ? { strokeDasharray: shape.dash } : {})}
          />
        );
      case "dots":
        return (
          <g key={key} fill={detailOn(shape.over)}>
            {shape.pts.map(([x, y]) => (
              <circle key={`${x}-${y}`} cx={x} cy={y} r={shape.r} />
            ))}
          </g>
        );
    }
  };

  // Shapes keep their drawing order; fine detail is grouped so it can drop out when small.
  const layer = (shapes: Shape[], prefix: string) =>
    shapes.map((s, i) =>
      isDetail(s) ? (
        <g key={`${prefix}${i}`} className="@max-[260px]:hidden">
          {draw(s, "d")}
        </g>
      ) : (
        draw(s, `${prefix}${i}`)
      ),
    );

  return (
    <div className={cn("@container", className)}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={VIEW_BOX}
        className="block h-auto w-full"
        role="img"
        aria-label={title ?? "Shoe silhouette"}
      >
        <defs>
          <clipPath id={clipId}>
            <path d={def.silhouetteOutline} />
          </clipPath>
          {finish && (
            <pattern id={`${clipId}finish`} width={finish === "suede" ? 9 : 16} height={finish === "suede" ? 9 : 16} patternUnits="userSpaceOnUse">
              {finish === "suede" ? <path d="M2 2l2 2M6 6l1 1" stroke={INK} strokeWidth="0.7" opacity="0.3" />
                : finish === "tumbled-leather" ? <path d="M2 4q3-3 5 0M10 12q2-2 4 0" fill="none" stroke={INK} strokeWidth="0.7" opacity="0.24" />
                  : <path d="M2 0L0 2M16 12l-4 4" stroke={INK} strokeWidth="0.8" opacity="0.16" />}
            </pattern>
          )}
        </defs>
        <path d={def.silhouetteOutline} fill={fillOf(def.base)} />
        <g clipPath={`url(#${clipId})`}>{layer(def.panels, "p")}</g>
        <path
          d={def.silhouetteOutline}
          fill="none"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinejoin="round"
        />
        {layer(def.overlays, "o")}
        {finish && <path d={def.silhouetteOutline} fill={`url(#${clipId}finish)`} pointerEvents="none" />}
        {layer(def.sole, "s")}
      </svg>
    </div>
  );
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Lace bars across a straight lace line from `a` to `b`. */
export function laces(
  a: [number, number],
  b: [number, number],
  count: number,
  outside: number,
  inside: number,
  w = 8,
): Shape[] {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  const nx = dy / len;
  const ny = -dx / len;
  const out: Shape[] = [];
  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const x = a[0] + dx * t;
    const y = a[1] + dy * t;
    out.push({
      t: "band",
      z: 5,
      w,
      d: `M${r1(x + nx * outside)} ${r1(y + ny * outside)} L${r1(x - nx * inside)} ${r1(y - ny * inside)}`,
    });
  }
  return out;
}

/** A closed strip along a quadratic curve that widens from `w0` to `w1`. */
export function taper(
  p0: [number, number],
  c: [number, number],
  p1: [number, number],
  w0: number,
  w1: number,
  steps = 14,
): string {
  const left: string[] = [];
  const right: string[] = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0];
    const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1];
    const tx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]);
    const ty = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
    const len = Math.hypot(tx, ty) || 1;
    const half = (w0 + (w1 - w0) * t) / 2;
    left.push(`${r1(x - (ty / len) * half)} ${r1(y + (tx / len) * half)}`);
    right.unshift(`${r1(x + (ty / len) * half)} ${r1(y - (tx / len) * half)}`);
  }
  return `M${left.join("L")}L${right.join("L")}Z`;
}

/** Evenly spaced points for toe box perforations. */
export function perforations(
  origin: [number, number],
  across: [number, number],
  down: [number, number],
  cols: number,
  rows: number,
): [number, number][] {
  const pts: [number, number][] = [];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols - r; c += 1) {
      pts.push([
        Math.round(origin[0] + across[0] * c + down[0] * r + (across[0] * r) / 2),
        Math.round(origin[1] + across[1] * c + down[1] * r + (across[1] * r) / 2),
      ]);
    }
  }
  return pts;
}

/** Short vertical tread ticks along a flat outsole. */
export function tread(from: number, to: number, y1: number, y2: number, step: number): string {
  let d = "";
  for (let x = from; x <= to; x += step) d += `M${x} ${y1}V${y2}`;
  return d;
}
