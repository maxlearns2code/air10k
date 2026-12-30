// Local-first demo store backed by localStorage with a deterministic seeded archive.
// On the server (SSR), reads always return the seeded baseline so initial hydration matches.
import {
  EDITION_CAP,
  getCategory,
  getFinish,
  colourAt,
  type CategoryKey,
  type FinishKey,
  type Status,
  type Zones,
} from "./catalog";
import {
  canTag,
  comboId,
  editionName,
  editionStory,
  isExportable,
  pairsRemaining,
  readinessNotes,
  rollEdition,
  type Edition,
} from "./rules";
import type {
  ArchivePage,
  ArchivePairDTO,
  BuyResult,
  ClaimResult,
  ExportRow,
  OwnerView,
  PairDTO,
  RollResult,
  SessionState,
  Stats,
  TransferDTO,
  TransferResult,
} from "./types";

const STORAGE_KEY = "air10k.store.v1";
const ARCHIVE_PAGE_SIZE = 24;

interface StoredPair extends PairDTO {
  sessionId: string;
  ownerKey: string | null;
  transfers: TransferDTO[];
}

interface StoreData {
  pairs: StoredPair[];
}

function makeSeedPair(input: {
  id: string;
  category: CategoryKey;
  zones: Zones;
  finish: FinishKey;
  status: Status;
  createdAt: string;
  editionNumber?: number;
  paidAt?: string;
  claimedAt?: string;
  claimed?: boolean;
  buyerName?: string;
  size?: string;
  ownerNumber?: number;
  ownerKey?: string;
}): StoredPair {
  const edition: Edition = {
    category: input.category,
    zones: input.zones,
    finish: input.finish,
  };
  const editionNumber = input.editionNumber ?? null;
  const paidAt = input.paidAt ?? null;
  const claimedAt = input.claimedAt ?? null;
  const ownerNumber = input.ownerNumber ?? null;
  return {
    id: input.id,
    comboId: comboId(edition),
    category: input.category,
    zones: input.zones,
    finish: input.finish,
    name: editionName(edition),
    story: editionStory(edition),
    status: input.status,
    createdAt: input.createdAt,
    editionNumber,
    paidAt,
    claimedAt,
    claimed: input.claimed ?? false,
    buyerName: input.buyerName ?? null,
    size: input.size ?? null,
    ownerNumber,
    sessionId: "00000000-0000-4000-8000-000000000000",
    ownerKey: input.ownerKey ?? null,
    transfers:
      editionNumber !== null && (paidAt ?? claimedAt) !== null && ownerNumber !== null
        ? [{ ownerNumber, at: (paidAt ?? claimedAt)! }]
        : [],
  };
}

const SEED_PAIRS: StoredPair[] = [
  makeSeedPair({
    id: "10000000-0000-4000-8000-000000000001",
    category: "aj1",
    zones: [2, 1, 0, 2, 1, 0],
    finish: "tumbled-leather",
    status: "bought",
    createdAt: "2026-12-21T10:00:00.000Z",
    editionNumber: 1,
    paidAt: "2026-12-21T10:04:00.000Z",
    claimedAt: "2026-12-21T10:05:00.000Z",
    claimed: true,
    buyerName: "Jordan Vance",
    size: "US 10",
    ownerNumber: 1,
    ownerKey: "000000000000000000000000000000000000000000000001",
  }),
  makeSeedPair({
    id: "10000000-0000-4000-8000-000000000002",
    category: "af1",
    zones: [1, 8, 6, 1, 6, 8],
    finish: "patent",
    status: "bought",
    createdAt: "2026-12-21T10:15:00.000Z",
    editionNumber: 2,
    paidAt: "2026-12-21T10:19:00.000Z",
    claimedAt: "2026-12-21T10:20:00.000Z",
    claimed: true,
    buyerName: "Samira Lind",
    size: "US 8.5",
    ownerNumber: 1,
    ownerKey: "000000000000000000000000000000000000000000000002",
  }),
  makeSeedPair({
    id: "10000000-0000-4000-8000-000000000003",
    category: "am90",
    zones: [0, 3, 1, 9, 0, 3],
    finish: "suede",
    status: "approved",
    createdAt: "2026-12-21T10:30:00.000Z",
  }),
  makeSeedPair({
    id: "10000000-0000-4000-8000-000000000004",
    category: "am95",
    zones: [0, 1, 7, 4, 1, 7],
    finish: "tumbled-leather",
    status: "approved",
    createdAt: "2026-12-21T10:45:00.000Z",
  }),
  makeSeedPair({
    id: "10000000-0000-4000-8000-000000000005",
    category: "tn",
    zones: [0, 4, 9, 6, 0, 4],
    finish: "patent",
    status: "draft",
    createdAt: "2026-12-21T11:00:00.000Z",
  }),
  makeSeedPair({
    id: "10000000-0000-4000-8000-000000000006",
    category: "aj1",
    zones: [1, 5, 0, 7, 1, 5],
    finish: "suede",
    status: "draft",
    createdAt: "2026-12-21T11:15:00.000Z",
  }),
];

function cloneSeedStore(): StoreData {
  return {
    pairs: SEED_PAIRS.map((p) => ({
      ...p,
      zones: [...p.zones] as Zones,
      transfers: p.transfers.map((t) => ({ ...t })),
    })),
  };
}

function loadStore(): StoreData {
  if (typeof window === "undefined") {
    return cloneSeedStore();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      if (parsed && Array.isArray(parsed.pairs)) {
        return { pairs: parsed.pairs };
      }
    }
  } catch {
    // Fall back to seeded state if storage is unreadable or corrupt.
  }
  const seeded = cloneSeedStore();
  saveStore(seeded);
  return seeded;
}

function saveStore(store: StoreData): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota errors in demo mode.
  }
}

function toPairDTO(pair: StoredPair): PairDTO {
  return {
    id: pair.id,
    comboId: pair.comboId,
    category: pair.category,
    zones: pair.zones,
    finish: pair.finish,
    name: pair.name,
    story: pair.story,
    status: pair.status,
    createdAt: pair.createdAt,
    editionNumber: pair.editionNumber,
    paidAt: pair.paidAt ?? null,
    claimedAt: pair.claimedAt,
    claimed: pair.claimed ?? pair.status === "bought",
    buyerName: pair.buyerName ?? null,
    size: pair.size ?? null,
    ownerNumber: pair.ownerNumber,
  };
}

function toArchivePairDTO(pair: StoredPair): ArchivePairDTO {
  return {
    ...toPairDTO(pair),
    transfers: pair.transfers,
  };
}

function generateOwnerKey(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function resetLocalStore(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function readStats(): Stats {
  const store = loadStore();
  const claimed = store.pairs.filter((p) => p.status === "bought").length;
  return { claimed, remaining: pairsRemaining(claimed) };
}

export function readSession(sessionId: string, limit: number): SessionState {
  const store = loadStore();
  const matching = store.pairs
    .filter((p) => p.sessionId === sessionId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));

  return {
    pairs: matching.slice(0, limit).map(toPairDTO),
    total: matching.length,
  };
}

export function rollForSession(sessionId: string, category: CategoryKey): RollResult {
  const store = loadStore();
  const taken = new Set(store.pairs.map((p) => p.comboId));
  const rolled = rollEdition(category, taken, () => Math.random());
  if (!rolled) return { ok: false, reason: "try_again" };

  const pair: StoredPair = {
    id: crypto.randomUUID(),
    comboId: comboId(rolled),
    category: rolled.category,
    zones: rolled.zones,
    finish: rolled.finish,
    name: editionName(rolled),
    story: editionStory(rolled),
    status: "approved",
    createdAt: new Date().toISOString(),
    editionNumber: null,
    paidAt: null,
    claimedAt: null,
    claimed: false,
    buyerName: null,
    size: null,
    ownerNumber: null,
    sessionId,
    ownerKey: null,
    transfers: [],
  };

  store.pairs.unshift(pair);
  saveStore(store);

  return { ok: true, pair: toPairDTO(pair) };
}

export function buyForSession(
  sessionId: string,
  pairId: string,
  checkout: { buyerName: string; size: string },
): BuyResult {
  const store = loadStore();
  const pair = store.pairs.find((p) => p.id === pairId);

  if (!pair || pair.sessionId !== sessionId) {
    return { ok: false, reason: "not_yours" };
  }
  const alreadyBoughtSku = store.pairs.some(
    (p) => p.comboId === pair.comboId && p.status === "bought",
  );
  if (pair.status === "bought" || alreadyBoughtSku) {
    return { ok: false, reason: "already_claimed" };
  }
  if (pair.status !== "approved") {
    return { ok: false, reason: "not_approved" };
  }

  const claimedCount = store.pairs.filter((p) => p.status === "bought").length;
  if (claimedCount >= EDITION_CAP) {
    return { ok: false, reason: "sold_out" };
  }

  const maxNumber = store.pairs.reduce(
    (max, p) => (p.editionNumber !== null && p.editionNumber > max ? p.editionNumber : max),
    0,
  );
  const editionNumber = maxNumber + 1;
  const paidAt = new Date().toISOString();

  pair.status = "bought";
  pair.editionNumber = editionNumber;
  pair.paidAt = paidAt;
  pair.claimed = false;
  pair.buyerName = checkout.buyerName.trim() || "Demo Shopper";
  pair.size = checkout.size;
  pair.ownerNumber = 1;
  pair.transfers = [{ ownerNumber: 1, at: paidAt }];

  saveStore(store);
  return { ok: true, pair: toPairDTO(pair) };
}

export function claimPaidEdition(sessionId: string, pairId: string): ClaimResult {
  const store = loadStore();
  const pair = store.pairs.find((p) => p.id === pairId);

  if (!pair || pair.sessionId !== sessionId) {
    return { ok: false, reason: "not_yours" };
  }
  if (pair.status !== "bought") {
    return { ok: false, reason: "not_paid" };
  }
  if (pair.claimed) {
    return { ok: false, reason: "already_claimed" };
  }

  const ownerKey = generateOwnerKey();
  pair.claimed = true;
  pair.claimedAt = new Date().toISOString();
  pair.ownerKey = ownerKey;

  saveStore(store);
  return { ok: true, pair: toPairDTO(pair), ownerKey };
}

export function readArchive(filters: {
  category?: CategoryKey | undefined;
  status?: Status | undefined;
  page: number;
}): ArchivePage {
  const store = loadStore();
  const filtered = store.pairs
    .filter((p) => {
      if (filters.category && p.category !== filters.category) return false;
      if (filters.status && p.status !== filters.status) return false;
      return true;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));

  const start = (filters.page - 1) * ARCHIVE_PAGE_SIZE;
  const pageItems = filtered.slice(start, start + ARCHIVE_PAGE_SIZE).map(toArchivePairDTO);

  return {
    pairs: pageItems,
    total: filtered.length,
    page: filters.page,
    pageSize: ARCHIVE_PAGE_SIZE,
  };
}

export function tagPair(
  pairId: string,
  status: "draft" | "flagged" | "approved",
): { ok: true } | { ok: false; reason: string } {
  const store = loadStore();
  const pair = store.pairs.find((p) => p.id === pairId);
  if (!pair) return { ok: false, reason: "not_found" };
  if (!canTag(pair.status, status)) return { ok: false, reason: "already_bought" };

  pair.status = status;
  saveStore(store);
  return { ok: true };
}

export function readExport(): ExportRow[] {
  const store = loadStore();
  return store.pairs
    .filter((p) => isExportable(p.status))
    .sort((a, b) => (a.editionNumber ?? Number.MAX_SAFE_INTEGER) - (b.editionNumber ?? Number.MAX_SAFE_INTEGER))
    .map((pair) => {
      const category = getCategory(pair.category);
      const finish = getFinish(pair.finish);
      return {
        sku: pair.comboId,
        editionNumber: pair.editionNumber,
        status: pair.status,
        silhouette: category.name,
        finish: finish.name,
        zones: pair.zones.map((colourIndex, idx) => {
          const colour = colourAt(colourIndex);
          return {
            zone: category.zoneLabels[idx] ?? `Zone ${idx + 1}`,
            colour: colour.name,
            hex: colour.hex,
          };
        }),
        name: pair.name,
        story: pair.story,
        readinessNotes: readinessNotes({
          category: pair.category,
          zones: pair.zones,
          finish: pair.finish,
        }),
        createdAt: pair.createdAt,
        claimedAt: pair.claimedAt,
      };
    });
}

export function readOwnerView(editionNumber: number, key: string | undefined): OwnerView {
  if (!key) return { valid: false };
  const store = loadStore();
  const pair = store.pairs.find((p) => p.editionNumber === editionNumber);
  if (!pair || !pair.ownerKey || pair.ownerKey !== key || pair.ownerNumber === null) {
    return { valid: false };
  }
  return {
    valid: true,
    pair: toPairDTO(pair),
    ownerNumber: pair.ownerNumber,
  };
}

export function transferEdition(editionNumber: number, key: string): TransferResult {
  const store = loadStore();
  const pair = store.pairs.find((p) => p.editionNumber === editionNumber);
  if (!pair || !pair.ownerKey || pair.ownerKey !== key || pair.ownerNumber === null) {
    return { ok: false };
  }

  const nextOwnerNumber = pair.ownerNumber + 1;
  const newKey = generateOwnerKey();
  pair.ownerNumber = nextOwnerNumber;
  pair.ownerKey = newKey;
  pair.transfers.push({ ownerNumber: nextOwnerNumber, at: new Date().toISOString() });

  saveStore(store);
  return { ok: true, newKey, ownerNumber: nextOwnerNumber };
}
