import { describe, expect, it } from "vitest";

import { CATEGORIES, EDITION_CAP, PALETTE, type Zones } from "@/lib/air10k/catalog";
import {
  COMBOS_PER_SILHOUETTE,
  COMBOS_TOTAL,
  canTag,
  checkContrast,
  claimRefusal,
  comboId,
  compareEditions,
  formatEditionNumber,
  isCardUnlocked,
  isDuplicate,
  isExportable,
  nextEditionNumber,
  pairsRemaining,
  rollEdition,
  editionName,
  editionStory,
  isTonal,
  type Edition,
} from "@/lib/air10k/rules";

const chicago: Edition = { category: "aj1", zones: [2, 1, 1, 2, 0, 0], finish: "tumbled-leather" };

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 2 ** 32;
    return s / 2 ** 32;
  };
}

describe("combo ID", () => {
  it("is the same every time for the same silhouette, colourway and finish", () => {
    expect(comboId(chicago)).toBe("AJ1-211200-T");
    expect(comboId({ ...chicago, zones: [...chicago.zones] as Zones })).toBe(comboId(chicago));
  });
  it("changes with silhouette, any zone, or finish", () => {
    expect(comboId({ ...chicago, category: "af1" })).not.toBe(comboId(chicago));
    expect(comboId({ ...chicago, zones: [2, 1, 1, 2, 0, 1] })).not.toBe(comboId(chicago));
    expect(comboId({ ...chicago, finish: "suede" })).not.toBe(comboId(chicago));
  });
  it("keeps one character per zone with all ten colours", () => {
    expect(comboId({ category: "tn", zones: [9, 8, 7, 6, 5, 0], finish: "patent" })).toBe("TN-987650-P");
  });
});

describe("duplicate check", () => {
  it("rejects a combo that already exists", () => {
    expect(isDuplicate("AJ1-211200-T", ["TN-000000-S", "AJ1-211200-T"])).toBe(true);
    expect(isDuplicate("AJ1-211200-T", ["TN-000000-S"])).toBe(false);
  });
  it("never rolls a combo that is already taken", () => {
    const taken = new Set<string>();
    for (let i = 0; i < 300; i += 1) {
      const edition = rollEdition("am90", taken, seeded(i + 1));
      expect(edition).not.toBeNull();
      if (!edition) continue;
      expect(taken.has(comboId(edition))).toBe(false);
      taken.add(comboId(edition));
    }
  });
});

describe("contrast check", () => {
  it("rejects an all-one-colour shoe", () => {
    expect(checkContrast({ ...chicago, zones: [0, 0, 0, 0, 0, 0] }).ok).toBe(false);
  });
  it("rejects near-identical neighbours such as OG Black on Obsidian throughout", () => {
    expect(checkContrast({ ...chicago, zones: [0, 4, 0, 4, 4, 2] }).ok).toBe(false);
  });
  it("judges hue as well as lightness across the ten colours", () => {
    const hex = (i: number) => PALETTE[i]?.hex ?? "";
    expect(isTonal(hex(0), hex(4))).toBe(true); // OG Black / Obsidian
    expect(isTonal(hex(1), hex(5))).toBe(true); // Clean White / Sail
    expect(isTonal(hex(1), hex(8))).toBe(true); // Clean White / Neutral Grey
    expect(isTonal(hex(5), hex(8))).toBe(true); // Sail / Neutral Grey
    expect(isTonal(hex(2), hex(9))).toBe(true); // Varsity Red / Infrared
    expect(isTonal(hex(3), hex(6))).toBe(false); // Wolf Grey / University Blue
    expect(isTonal(hex(3), hex(7))).toBe(false); // Wolf Grey / Pine Green
    expect(isTonal(hex(6), hex(7))).toBe(false); // University Blue / Pine Green
    expect(isTonal(hex(3), hex(8))).toBe(false); // Wolf Grey / Neutral Grey
  });
  it("accepts a clearly contrasted colourway", () => {
    expect(checkContrast({ ...chicago, zones: [0, 1, 2, 6, 7, 3] }).ok).toBe(true);
  });
  it("rejects a repeated colour on each neighbouring edge in every category", () => {
    for (const category of CATEGORIES) {
      for (const [a, b] of category.neighbours) {
        const zones: Zones = [0, 1, 2, 6, 7, 3];
        zones[b] = zones[a] ?? 0;
        const result = checkContrast({ category: category.key, zones, finish: "suede" });
        expect(result.repeatedNeighbours).toBeGreaterThan(0);
        expect(result.ok).toBe(false);
      }
    }
  });
  it("specifically rejects matching Collar Flap and Laces even when other colours contrast", () => {
    expect(checkContrast({ ...chicago, zones: [0, 1, 2, 6, 7, 7] }).ok).toBe(false);
  });
  it("never rolls matching neighbouring colours across any of the five categories", () => {
    for (const category of CATEGORIES) {
      for (let i = 0; i < 250; i += 1) {
        const edition = rollEdition(category.key, new Set(), seeded(i + 1));
        expect(edition).not.toBeNull();
        if (!edition) throw new Error("No edition rolled");
        for (const [a, b] of category.neighbours) expect(edition.zones[a]).not.toBe(edition.zones[b]);
      }
    }
  });
  it("only rolls editions that pass", () => {
    for (let i = 0; i < 200; i += 1) {
      const edition = rollEdition("tn", new Set(), seeded(i + 7));
      expect(edition && checkContrast(edition).ok).toBe(true);
    }
  });
});

describe("combo math", () => {
  it("gives 3,000,000 per silhouette and 15,000,000 across all five", () => {
    expect(PALETTE).toHaveLength(10);
    expect(COMBOS_PER_SILHOUETTE).toBe(3_000_000);
    expect(COMBOS_TOTAL).toBe(15_000_000);
  });
});

describe("rolling", () => {
  it("has no roll limit: hundreds of rolls in a row all produce an edition", () => {
    const taken = new Set<string>();
    for (let i = 0; i < 500; i += 1) {
      const edition = rollEdition("aj1", taken, seeded(i + 11));
      expect(edition).not.toBeNull();
      if (edition) taken.add(comboId(edition));
    }
    expect(taken.size).toBe(500);
  });
});

describe("names and stories", () => {
  it("are the same every time for the same SKU", () => {
    expect(editionName(chicago)).toBe(editionName({ ...chicago, zones: [...chicago.zones] as Zones }));
    expect(editionStory(chicago)).toBe(editionStory({ ...chicago }));
  });
  it("come from the colourway and finish, with nothing left unfilled", () => {
    for (const category of CATEGORIES) {
      for (let i = 0; i < 200; i += 1) {
        const edition = rollEdition(category.key, new Set(), seeded(i + 3));
        if (!edition) throw new Error("no edition");
        const name = editionName(edition);
        const story = editionStory(edition);
        expect(name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
        expect(story).toContain(category.name);
        expect(`${name} ${story}`).not.toMatch(/undefined|null|\{|\$/);
      }
    }
  });
});

describe("claiming", () => {
  const base = { ownedBySession: true, claimedSoFar: 0 } as const;
  it("is refused until the pair is approved", () => {
    expect(claimRefusal({ ...base, status: "draft" })).toBe("not_approved");
    expect(claimRefusal({ ...base, status: "flagged" })).toBe("not_approved");
    expect(claimRefusal({ ...base, status: "approved" })).toBeNull();
  });
  it("is refused for someone else's pair and for a pair already claimed", () => {
    expect(claimRefusal({ ...base, status: "approved", ownedBySession: false })).toBe("not_yours");
    expect(claimRefusal({ ...base, status: "bought" })).toBe("already_claimed");
  });
  it("lowers the countdown by one per claim and stops hard at 0 / 10,000", () => {
    expect(pairsRemaining(0)).toBe(10_000);
    expect(pairsRemaining(1)).toBe(9_999);
    expect(pairsRemaining(EDITION_CAP)).toBe(0);
    expect(pairsRemaining(EDITION_CAP + 5)).toBe(0);
    expect(claimRefusal({ status: "approved", ownedBySession: true, claimedSoFar: EDITION_CAP })).toBe(
      "sold_out",
    );
  });
  it("numbers editions in claim order, 1 to 10,000", () => {
    expect(nextEditionNumber(0)).toBe(1);
    expect(nextEditionNumber(41)).toBe(42);
    expect(nextEditionNumber(EDITION_CAP)).toBeNull();
    expect(formatEditionNumber(1)).toBe("#00001");
  });
});

describe("tags", () => {
  it("lets Nike set Draft, Flagged and Approved but never Bought", () => {
    expect(canTag("draft", "approved")).toBe(true);
    expect(canTag("approved", "flagged")).toBe(true);
    expect(canTag("approved", "bought")).toBe(false);
  });
  it("never changes a bought pair", () => {
    expect(canTag("bought", "draft")).toBe(false);
    expect(canTag("bought", "approved")).toBe(false);
  });
});

describe("edition card and export", () => {
  it("keeps the card locked unless the pair is bought", () => {
    expect(isCardUnlocked("bought")).toBe(true);
    expect(["draft", "flagged", "approved"].some((s) => isCardUnlocked(s as never))).toBe(false);
  });
  it("exports only approved and bought pairs", () => {
    expect(isExportable("approved")).toBe(true);
    expect(isExportable("bought")).toBe(true);
    expect(isExportable("draft")).toBe(false);
    expect(isExportable("flagged")).toBe(false);
  });
});

describe("compare", () => {
  it("counts the zones that differ on the same silhouette", () => {
    const other: Edition = { category: "aj1", zones: [2, 1, 5, 3, 4, 2], finish: "suede" };
    expect(compareEditions(chicago, other)).toEqual({ differingZones: [2, 3, 4, 5], finishDiffers: true });
  });
  it("gives no zone count across different silhouettes", () => {
    expect(compareEditions(chicago, { ...chicago, category: "tn" })).toBeNull();
  });
});
