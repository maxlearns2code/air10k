import type { AngleKey, CategoryKey, FinishKey, Zones } from "@/lib/air10k/catalog";

import { SilhouetteSvg, type Shape, type SilhouetteDef } from "./base";
import { AIR_FORCE, AIR_MAX_90, AIR_MAX_95, JORDAN, TN } from "./defs";

const SIDE: Record<CategoryKey, SilhouetteDef> = {
  aj1: JORDAN,
  af1: AIR_FORCE,
  am90: AIR_MAX_90,
  am95: AIR_MAX_95,
  tn: TN,
};

// Orthographic drawings, not invented photographs. Each category keeps its own
// toe width, collar height, panel construction and sole / Air-unit details.
const PROPORTIONS: Record<CategoryKey, { width: number; collar: number; sole: number }> = {
  aj1: { width: 100, collar: 80, sole: 24 },
  af1: { width: 115, collar: 185, sole: 46 },
  am90: { width: 102, collar: 160, sole: 42 },
  am95: { width: 108, collar: 150, sole: 38 },
  tn: { width: 98, collar: 150, sole: 40 },
};

const panel = (z: number, d: string): Shape => ({ t: "fill", z, d });
const line = (over: number, d: string): Shape => ({ t: "line", over, d, keep: true, w: 2.5 });

function top(category: CategoryKey): SilhouetteDef {
  const { width: w } = PROPORTIONS[category];
  const outline = `M400 38C${400 - w} 38 ${385 - w} 90 ${400 - w} 170L${425 - w} 370Q${425 - w} 432 400 440Q${375 + w} 432 ${375 + w} 370L${400 + w} 170C${415 + w} 90 ${400 + w} 38 400 38Z`;
  const panels: Shape[] = [
    panel(3, `M260 22H540V176L452 230H348L260 176Z`),
    panel(2, `M400 54C330 54 318 100 328 148Q400 170 472 148C482 100 470 54 400 54Z`),
    panel(3, "M310 156L356 178L358 330L330 370Z"),
    panel(3, "M490 156L444 178L442 330L470 370Z"),
    panel(4, "M316 336Q400 298 484 336V460H316Z"),
    { t: "fill", z: "locked", d: "M350 358Q400 330 450 358L442 396Q400 420 358 396Z" },
    panel(4, "M364 168H436L434 322Q400 342 366 322Z"),
    ...Array.from({ length: category === "aj1" ? 8 : 6 }, (_, i): Shape => ({
      t: "band",
      z: 5,
      w: 7,
      d: `M350 ${186 + i * 18}L450 ${197 + i * 18}`,
    })),
  ];
  if (category === "aj1" || category === "af1") {
    panels.push({
      t: "dots",
      over: 2,
      r: 2.5,
      pts: [
        [370, 90],
        [400, 86],
        [430, 90],
        [354, 113],
        [384, 110],
        [414, 110],
        [444, 113],
        [370, 134],
        [400, 134],
        [430, 134],
      ],
    });
  }
  if (category === "am95") {
    for (let i = 0; i < 4; i++)
      panels.push(
        line(
          i < 2 ? 3 : 2,
          `M${307 + i * 9} 165Q${330 + i * 6} 245 ${331 + i * 7} 326M${493 - i * 9} 165Q${470 - i * 6} 245 ${469 - i * 7} 326`,
        ),
      );
  }
  if (category === "tn") {
    for (let i = 0; i < 5; i++)
      panels.push({
        t: "band",
        z: 3,
        w: 6,
        d: `M${315 + i * 4} ${158 + i * 34}Q344 ${180 + i * 30} 356 ${186 + i * 27}M${485 - i * 4} ${158 + i * 34}Q456 ${180 + i * 30} 444 ${186 + i * 27}`,
      });
  }
  if (category === "am90")
    panels.push(panel(4, "M306 192H334V242H310Z"), panel(4, "M466 192H494L490 242H466Z"));
  return {
    silhouetteOutline: outline,
    base: 2,
    panels,
    overlays: [],
    sole: [
      { t: "band", z: 0, w: 10, d: outline },
      { t: "band", z: 1, w: 5, d: outline },
    ],
  };
}

function heel(category: CategoryKey): SilhouetteDef {
  const { width: w, collar: y, sole: h } = PROPORTIONS[category];
  const left = 400 - w,
    right = 400 + w;
  const outline = `M${left} 380L${left + 10} ${y + 28}Q${left + 14} ${y} 400 ${y}Q${right - 14} ${y} ${right - 10} ${y + 28}L${right} 380Z`;
  const panels: Shape[] = [
    panel(2, `M${left} ${y + 58}Q400 ${y + 86} ${right} ${y + 58}V400H${left}Z`),
    panel(3, `M${left} 286Q400 250 ${right} 286V400H${left}Z`),
    panel(4, `M350 ${y - 4}H450V${y + 94}Q400 ${y + 112} 350 ${y + 94}Z`),
    line(4, `M364 ${y + 34}H436M364 ${y + 50}H436`),
    line(3, `M${left + 12} 302Q400 268 ${right - 12} 302`),
    { t: "band", z: 5, w: 8, d: `M386 ${y + 14}V${y - 14}H414V${y + 14}` },
  ];
  if (category === "aj1")
    panels.push(
      panel(
        4,
        `M${left} ${y + 24}Q400 ${y + 68} ${right} ${y + 24}V${y + 122}Q400 ${y + 150} ${left} ${y + 122}Z`,
      ),
      line(4, `M${left + 12} ${y + 112}Q400 ${y + 136} ${right - 12} ${y + 112}`),
    );
  if (category === "am95") {
    for (let i = 0; i < 4; i++)
      panels.push(
        line(
          i < 2 ? 2 : 3,
          `M${left + 6} ${y + 102 + i * 30}Q400 ${y + 126 + i * 30} ${right - 6} ${y + 102 + i * 30}`,
        ),
      );
  }
  if (category === "tn") {
    for (let i = 0; i < 3; i++)
      panels.push({
        t: "band",
        z: 3,
        w: 7,
        d: `M${left + 12 + i * 20} ${y + 76}Q${left + 14 + i * 18} 272 388 310M${right - 12 - i * 20} ${y + 76}Q${right - 14 - i * 18} 272 412 310`,
      });
    panels.push(panel(4, "M378 288H422L434 306L422 324H378L366 306Z"));
  }
  const sole: Shape[] = [
    panel(1, `M${left} 380H${right}L${right + 4} ${380 + h}H${left - 4}Z`),
    panel(
      0,
      `M${left - 4} ${380 + h}H${right + 4}V${392 + h}Q400 ${402 + h} ${left - 4} ${392 + h}Z`,
    ),
  ];
  if (["am90", "am95", "tn"].includes(category)) {
    sole.push(
      { t: "fill", z: "locked", d: `M${left + 28} 390H${right - 28}V${374 + h}H${left + 28}Z` },
      line(1, `M382 392V${372 + h}M418 392V${372 + h}`),
    );
  } else sole.push(line(1, `M${left + 10} ${380 + h / 2}H${right - 10}`));
  return { silhouetteOutline: outline, base: 2, panels, overlays: [], sole };
}

function medial(category: CategoryKey): SilhouetteDef {
  const def = SIDE[category];
  // Inner profile retains the locked construction but omits outer-side badges
  // and uses a shorter inner-side mark. Mirroring sets the opposite facing.
  return {
    ...def,
    panels: def.panels.filter((s) => !(s.t === "line" && s.over === 4 && s.w === 2)),
    overlays: def.overlays.map((s) =>
      s.t === "fill" && category !== "tn"
        ? {
            ...s,
            d: "M420 260C398 286 402 314 434 314C482 314 562 280 662 230C582 256 510 282 466 286C436 288 422 280 420 260Z",
          }
        : s,
    ),
  };
}

export function StudioAngle({
  category,
  zones,
  finish,
  angle,
  title,
}: {
  category: CategoryKey;
  zones: Zones;
  finish: FinishKey;
  angle: AngleKey;
  title: string;
}) {
  const def =
    angle === "top"
      ? top(category)
      : angle === "heel"
        ? heel(category)
        : angle === "medial"
          ? medial(category)
          : SIDE[category];
  return (
    <SilhouetteSvg
      def={def}
      zones={zones}
      finish={finish}
      title={title}
      className={angle === "medial" ? "w-full -scale-x-100" : "w-full"}
    />
  );
}
