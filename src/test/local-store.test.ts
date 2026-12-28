import { beforeEach, describe, expect, it } from "vitest";

import {
  buyForSession,
  claimPaidEdition,
  readArchive,
  readOwnerView,
  readStats,
  resetLocalStore,
  rollForSession,
  transferEdition,
} from "../lib/air10k/local-store";

describe("local-store Buy -> Pay -> Claim flow", () => {
  const sessionId = "11111111-1111-4111-8111-111111111111";

  beforeEach(() => {
    resetLocalStore();
  });

  it("rolls an approved pair, buys it, updates archive, and unlocks claim + owner link", () => {
    const initialStats = readStats();
    const rolled = rollForSession(sessionId, "aj1");
    expect(rolled.ok).toBe(true);
    if (!rolled.ok) return;

    expect(rolled.pair.status).toBe("approved");
    expect(rolled.pair.claimed).toBe(false);

    // Cannot claim before buying
    const earlyClaim = claimPaidEdition(sessionId, rolled.pair.id);
    expect(earlyClaim).toEqual({ ok: false, reason: "not_paid" });

    // Buy the pair
    const bought = buyForSession(sessionId, rolled.pair.id, {
      buyerName: "Alex Mercer",
      size: "US 10",
    });
    expect(bought.ok).toBe(true);
    if (!bought.ok) return;

    expect(bought.pair.status).toBe("bought");
    expect(bought.pair.claimed).toBe(false);
    expect(bought.pair.buyerName).toBe("Alex Mercer");
    expect(bought.pair.size).toBe("US 10");
    expect(bought.pair.editionNumber).toBeGreaterThan(0);

    // Archive and stats update immediately after buying
    const updatedStats = readStats();
    expect(updatedStats.claimed).toBe(initialStats.claimed + 1);
    const archive = readArchive({ status: "bought", page: 1 });
    expect(archive.pairs.some((p) => p.id === rolled.pair.id && p.buyerName === "Alex Mercer")).toBe(true);

    // Claim after buying unlocks owner key
    const claimed = claimPaidEdition(sessionId, rolled.pair.id);
    expect(claimed.ok).toBe(true);
    if (!claimed.ok) return;

    expect(claimed.pair.claimed).toBe(true);
    const editionNumber = claimed.pair.editionNumber!;
    const ownerView = readOwnerView(editionNumber, claimed.ownerKey);
    expect(ownerView.valid).toBe(true);

    // Transfer rotates key
    const transferred = transferEdition(editionNumber, claimed.ownerKey);
    expect(transferred.ok).toBe(true);
    if (!transferred.ok) return;

    expect(readOwnerView(editionNumber, claimed.ownerKey).valid).toBe(false);
    expect(readOwnerView(editionNumber, transferred.newKey).valid).toBe(true);
  });
});
