// The Air10K rules engine: pure functions, no I/O. The database enforces the same
// limits atomically; these functions decide and explain them.
import {
  CATEGORIES,
  EDITION_CAP,
  FINISHES,
  PALETTE,
  ZONE_COUNT,
  colourAt,
  getCategory,
  getFinish,
  type CategoryKey,
  type FinishKey,
  type Status,
  type Zones,
} from "./catalog";

export interface Edition {
  category: CategoryKey;
  zones: Zones;
  finish: FinishKey;
}

/** Deterministic SKU: the same silhouette, colourway and finish always give the same ID. */
export function comboId(edition: Edition): string {
  const category = getCategory(edition.category);
  const finish = getFinish(edition.finish);
  return `${category.code}-${edition.zones.join("")}-${finish.code}`;
}

export function isValidZones(value: unknown): value is Zones {
  return (
    Array.isArray(value) &&
    value.length === ZONE_COUNT &&
    value.every((v) => Number.isInteger(v) && v >= 0 && v < PALETTE.length)
  );
}

type Lab = [number, number, number];

function oklab(hex: string): Lab {
  const channel = (offset: number) => {
    const v = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const r = channel(1);
  const g = channel(3);
  const b = channel(5);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** Perceptual distance between two colours: lightness and hue both count. */
export function colourDistance(hexA: string, hexB: string): number {
  const a = oklab(hexA);
  const b = oklab(hexB);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

const NEAR_IDENTICAL = 0.1;
const CLOSE = 0.15;
const SAME_SATURATION = 0.06;

/**
 * Two colours a viewer cannot tell apart at a glance on neighbouring panels: near-identical
 * (OG Black / Obsidian, Clean White / Sail), or close and equally saturated (Clean White /
 * Neutral Grey, Varsity Red / Infrared). A grey beside a clear colour of similar lightness
 * (Wolf Grey / University Blue) is not tonal: the hue separates them.
 */
export function isTonal(hexA: string, hexB: string): boolean {
  const distance = colourDistance(hexA, hexB);
  if (distance < NEAR_IDENTICAL) return true;
  if (distance >= CLOSE) return false;
  const a = oklab(hexA);
  const b = oklab(hexB);
  return Math.abs(Math.hypot(a[1], a[2]) - Math.hypot(b[1], b[2])) < SAME_SATURATION;
}

const MAX_LOW_CONTRAST_NEIGHBOURS = 2;
const MIN_DISTINCT_COLOURS = 3;

export interface ContrastResult {
  ok: boolean;
  lowContrastNeighbours: number;
  distinctColours: number;
  repeatedNeighbours: number;
}

export function checkContrast(edition: Edition): ContrastResult {
  const category = getCategory(edition.category);
  let low = 0;
  let repeated = 0;
  for (const [a, b] of category.neighbours) {
    const za = edition.zones[a];
    const zb = edition.zones[b];
    if (za === undefined || zb === undefined) continue;
    if (za === zb) repeated += 1;
    if (isTonal(colourAt(za).hex, colourAt(zb).hex)) low += 1;
  }
  const distinct = new Set(edition.zones).size;
  return {
    ok: repeated === 0 && low <= MAX_LOW_CONTRAST_NEIGHBOURS && distinct >= MIN_DISTINCT_COLOURS,
    lowContrastNeighbours: low,
    distinctColours: distinct,
    repeatedNeighbours: repeated,
  };
}

export function isDuplicate(id: string, existing: Iterable<string>): boolean {
  for (const other of existing) if (other === id) return true;
  return false;
}

/**
 * Rolls one valid edition for a category: passes contrast and is not in `taken`.
 * `random` returns a number in [0, 1). Returns null when no valid edition was found.
 */
export function rollEdition(
  category: CategoryKey,
  taken: ReadonlySet<string>,
  random: () => number,
  maxAttempts = 400,
): Edition | null {
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const zones = Array.from({ length: ZONE_COUNT }, () =>
      Math.min(PALETTE.length - 1, Math.floor(random() * PALETTE.length)),
    ) as Zones;
    const finish = FINISHES[Math.min(FINISHES.length - 1, Math.floor(random() * FINISHES.length))];
    if (!finish) continue;
    const edition: Edition = { category, zones, finish: finish.key };
    if (!checkContrast(edition).ok) continue;
    if (taken.has(comboId(edition))) continue;
    return edition;
  }
  return null;
}

export const COMBOS_PER_SILHOUETTE = PALETTE.length ** ZONE_COUNT * FINISHES.length;
export const COMBOS_TOTAL = COMBOS_PER_SILHOUETTE * CATEGORIES.length;

// --- Drop rules -----------------------------------------------------------

export function pairsRemaining(claimed: number): number {
  return Math.max(0, EDITION_CAP - Math.max(0, claimed));
}

export type ClaimRefusal = "not_yours" | "already_claimed" | "not_approved" | "sold_out";

/** A pair can be claimed only by the session that rolled it, once approved, while pairs remain. */
export function claimRefusal(input: {
  status: Status;
  ownedBySession: boolean;
  claimedSoFar: number;
}): ClaimRefusal | null {
  if (!input.ownedBySession) return "not_yours";
  if (input.status === "bought") return "already_claimed";
  if (input.status !== "approved") return "not_approved";
  if (pairsRemaining(input.claimedSoFar) === 0) return "sold_out";
  return null;
}

/** Next number in claim order: the first claim is 1, the last is the cap. */
export function nextEditionNumber(highestSoFar: number): number | null {
  const next = highestSoFar + 1;
  return next > EDITION_CAP ? null : next;
}

/** Tags Nike can set by hand. Bought only ever comes from a confirmed claim and cannot be undone. */
export const TAGGABLE: readonly Status[] = ["draft", "flagged", "approved"];
export function canTag(current: Status, next: Status): boolean {
  return current !== "bought" && TAGGABLE.includes(next);
}

export function isCardUnlocked(status: Status): boolean {
  return status === "bought";
}

export function isExportable(status: Status): boolean {
  return status === "approved" || status === "bought";
}

export function formatEditionNumber(n: number): string {
  return `#${String(n).padStart(5, "0")}`;
}

// --- Compare --------------------------------------------------------------

export interface Comparison {
  differingZones: number[];
  finishDiffers: boolean;
}

/** Only editions of the same silhouette are compared zone by zone. */
export function compareEditions(a: Edition, b: Edition): Comparison | null {
  if (a.category !== b.category) return null;
  const differingZones: number[] = [];
  for (let i = 0; i < ZONE_COUNT; i += 1) {
    if (a.zones[i] !== b.zones[i]) differingZones.push(i);
  }
  return { differingZones, finishDiffers: a.finish !== b.finish };
}

// --- Naming and notes -----------------------------------------------------
// Names and stories come from rules and word lists only. Both are derived from the SKU,
// so the same edition always reads the same.

const COLOUR_WORDS: readonly (readonly string[])[] = [
  ["Black", "Midnight", "Carbon"],
  ["White", "Chalk", "Blank"],
  ["Varsity", "Crimson", "Letterman"],
  ["Wolf", "Graphite", "Overcast"],
  ["Obsidian", "Navy", "Deepwater"],
  ["Sail", "Parchment", "Vintage"],
  ["University", "Carolina", "Skyline"],
  ["Pine", "Conifer", "Evergreen"],
  ["Neutral", "Concrete", "Platinum"],
  ["Infrared", "Ember", "Flare"],
];

const FINISH_WORDS: Record<FinishKey, readonly string[]> = {
  "tumbled-leather": ["Ledger", "Standard", "Archive", "Issue", "Heritage"],
  suede: ["Field", "Dust", "Quiet", "Study", "Drift"],
  patent: ["Signal", "Gloss", "Mirror", "Lacquer", "Flash"],
};

const STORIES: readonly ((p: { shoe: string; lead: string; second: string; finish: string; zone: string }) => string)[] = [
  (p) => `${p.shoe} in ${p.lead} over ${p.second}, finished in ${p.finish}.`,
  (p) => `${p.lead} leads and ${p.second} answers; ${p.finish} holds the ${p.shoe} together.`,
  (p) => `A ${p.finish} ${p.shoe} that sets ${p.lead} against ${p.second} and leaves the shape alone.`,
  (p) => `${p.second} on the ${p.zone}, ${p.lead} where it counts: ${p.shoe}, ${p.finish}.`,
  (p) => `Same ${p.shoe}, new argument: ${p.lead} and ${p.second}, settled in ${p.finish}.`,
];

function seedOf(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(list: readonly T[], seed: number): T {
  const item = list[seed % list.length];
  if (item === undefined) throw new Error("Empty word list");
  return item;
}

/** The two lead colours: the most used on the upper, then the next; the sole breaks a tie of one. */
function leadColours(edition: Edition): { lead: number; second: number; secondZone: number } {
  const counts = new Map<number, number>();
  for (const z of edition.zones.slice(2)) counts.set(z, (counts.get(z) ?? 0) + 1);
  const ranked = [...counts.entries()].sort((x, y) => y[1] - x[1] || x[0] - y[0]).map(([z]) => z);
  const lead = ranked[0] ?? 0;
  const second = ranked[1] ?? edition.zones.find((z) => z !== lead) ?? lead;
  return { lead, second, secondZone: Math.max(0, edition.zones.lastIndexOf(second)) };
}

export function editionName(edition: Edition): string {
  const seed = seedOf(comboId(edition));
  const { lead } = leadColours(edition);
  return `${pick(COLOUR_WORDS[lead] ?? ["Air"], seed)} ${pick(FINISH_WORDS[edition.finish], seed >>> 8)}`;
}

export function editionStory(edition: Edition): string {
  const seed = seedOf(comboId(edition));
  const category = getCategory(edition.category);
  const { lead, second, secondZone } = leadColours(edition);
  return pick(STORIES, seed >>> 16)({
    shoe: category.name,
    lead: colourAt(lead).name,
    second: colourAt(second).name,
    finish: getFinish(edition.finish).name.toLowerCase(),
    zone: (category.zoneLabels[secondZone] ?? "upper").toLowerCase(),
  });
}

/** Notes for the factory: what to watch when this digital edition becomes a physical pair. */
export function readinessNotes(edition: Edition): string[] {
  const notes: string[] = [];
  const finish = getFinish(edition.finish);
  if (finish.key === "patent") notes.push("Patent: check creasing at the toe flex before sign-off.");
  if (finish.key === "suede") notes.push("Suede: dye lots must be matched across both shoes.");
  if (finish.key === "tumbled-leather") notes.push("Tumbled leather: grain varies per hide; approve a sample panel.");
  const [outsole, midsole, , overlay, , laces] = edition.zones;
  if (midsole === 1 || midsole === 5 || midsole === 8) notes.push("Light midsole: confirm paint adhesion and yellowing tolerance.");
  if (outsole === 2 || outsole === 9) notes.push("Red outsole: test colour transfer on light surfaces.");
  if ((overlay === 2 || overlay === 9) && finish.key === "suede")
    notes.push("Red suede overlay: bleed test against adjacent light panels.");
  if (edition.zones.includes(9)) notes.push("Infrared: fluorescent pigment, confirm lightfastness.");
  if (edition.zones.includes(6) || edition.zones.includes(7))
    notes.push("University Blue / Pine Green: match to the approved colour standard under daylight.");
  if (laces === 0 || laces === 4) notes.push("Dark laces: standard stock, no dye order needed.");
  else notes.push("Laces: confirm matching lace stock is available in production volume.");
  const check = checkContrast(edition);
  if (check.lowContrastNeighbours > 0)
    notes.push(`${check.lowContrastNeighbours} neighbouring panel pair(s) are tonal: specify contrast stitching.`);
  return notes;
}
