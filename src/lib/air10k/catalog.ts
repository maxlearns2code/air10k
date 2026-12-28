// Locked palette, finishes and categories. Shared by browser and server.

export const PALETTE = [
  { key: "og-black", name: "OG Black", hex: "#0A0A0A" },
  { key: "clean-white", name: "Clean White", hex: "#F5F5F5" },
  { key: "varsity-red", name: "Varsity Red", hex: "#CE1141" },
  { key: "wolf-grey", name: "Wolf Grey", hex: "#8A8D91" },
  { key: "obsidian", name: "Obsidian", hex: "#1B1F2A" },
  { key: "sail", name: "Sail", hex: "#E8E1D3" },
  // Added later: always append, never reorder. A SKU stores each colour's position.
  { key: "university-blue", name: "University Blue", hex: "#56A0D3" },
  { key: "pine-green", name: "Pine Green", hex: "#01796F" },
  { key: "neutral-grey", name: "Neutral Grey", hex: "#C4C6C8" },
  { key: "infrared", name: "Infrared", hex: "#FF4F38" },
] as const;

export const FINISHES = [
  { key: "tumbled-leather", name: "Tumbled Leather", code: "T" },
  { key: "suede", name: "Suede", code: "S" },
  { key: "patent", name: "Patent", code: "P" },
] as const;

export const ZONE_COUNT = 6;
export const EDITION_CAP = 10_000;

export type CategoryKey = "aj1" | "af1" | "am90" | "am95" | "tn";
export type FinishKey = (typeof FINISHES)[number]["key"];
/** Six palette indexes: outsole, midsole, then the four upper zones of the silhouette. */
export type Zones = [number, number, number, number, number, number];

export interface Category {
  key: CategoryKey;
  code: string;
  name: string;
  index: string;
  zoneLabels: [string, string, string, string, string, string];
  /** Pairs of zones that sit next to each other on the shoe, used by the contrast rule. */
  neighbours: [number, number][];
  tells: string;
}

const UPPER_NEIGHBOURS: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [2, 4],
  [3, 4],
  [2, 5],
  [3, 5],
  [4, 5], // Collar flap / heel counter touches the lace line.
  [1, 3],
  [1, 4],
];

export const CATEGORIES: Category[] = [
  {
    key: "aj1",
    code: "AJ1",
    name: "Air Jordan 1",
    index: "01",
    zoneLabels: ["Outsole", "Midsole", "Quarter Upper", "Toe Overlay", "Collar Flap", "Laces"],
    neighbours: UPPER_NEIGHBOURS,
    tells: "Tall collar, slim angled midsole, winged ankle flap",
  },
  {
    key: "af1",
    code: "AF1",
    name: "Air Force 1",
    index: "02",
    zoneLabels: ["Outsole", "Midsole", "Vamp & Quarter", "Toe & Eyestay", "Heel Tab & Foxing", "Laces"],
    neighbours: UPPER_NEIGHBOURS,
    tells: "Low collar, thick cupsole with heel block, rounded toe box",
  },
  {
    key: "am90",
    code: "AM90",
    name: "Air Max 90",
    index: "03",
    zoneLabels: ["Outsole", "Midsole", "Mesh Upper", "Mudguard & Eyestay", "Heel Cassette", "Laces"],
    neighbours: UPPER_NEIGHBOURS,
    tells: "Wedge runner, ribbed heel cassette, angled mudguard",
  },
  {
    key: "am95",
    code: "AM95",
    name: "Air Max 95",
    index: "04",
    zoneLabels: ["Outsole", "Midsole", "Lower Panels", "Upper Panels", "Mesh & Tongue", "Laces & Loops"],
    neighbours: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [3, 5],
      [2, 4],
    ],
    tells: "Graduated side panels, lace loops, multi-window Air",
  },
  {
    key: "tn",
    code: "TN",
    name: "TN",
    index: "05",
    zoneLabels: ["Outsole", "Midsole", "Mesh Upper", "Exoskeleton Veins", "Toe & Heel Counter", "Laces"],
    neighbours: UPPER_NEIGHBOURS,
    tells: "Exoskeleton side veins over a mesh upper",
  },
];

export const CATEGORY_KEYS = CATEGORIES.map((c) => c.key) as [CategoryKey, ...CategoryKey[]];

export function getCategory(key: string): Category {
  const found = CATEGORIES.find((c) => c.key === key);
  if (!found) throw new Error(`Unknown category: ${key}`);
  return found;
}

export function isCategoryKey(value: unknown): value is CategoryKey {
  return typeof value === "string" && CATEGORIES.some((c) => c.key === value);
}

export function colourAt(index: number) {
  const colour = PALETTE[index];
  if (!colour) throw new Error(`Unknown palette index: ${index}`);
  return colour;
}

export function getFinish(key: string) {
  const found = FINISHES.find((f) => f.key === key);
  if (!found) throw new Error(`Unknown finish: ${key}`);
  return found;
}

export const STATUSES = ["draft", "flagged", "approved", "bought"] as const;
export type Status = (typeof STATUSES)[number];
export const STATUS_LABEL: Record<Status, string> = {
  draft: "Draft",
  flagged: "Flagged",
  approved: "Approved",
  bought: "Bought",
};

export const ANGLES = [
  { key: "lateral", name: "Lateral Profile" },
  { key: "medial", name: "Medial / Inner Side" },
  { key: "top", name: "Top-Down" },
  { key: "heel", name: "Heel Detail" },
] as const;
export type AngleKey = (typeof ANGLES)[number]["key"];
