import type { CategoryKey, FinishKey, Status, Zones } from "./catalog";

/** An edition as the browser sees it. Never carries session IDs or ownership keys. */
export interface PairDTO {
  id: string;
  comboId: string;
  category: CategoryKey;
  zones: Zones;
  finish: FinishKey;
  name: string;
  story: string;
  status: Status;
  createdAt: string;
  editionNumber: number | null;
  paidAt: string | null;
  claimedAt: string | null;
  claimed: boolean;
  buyerName: string | null;
  size: string | null;
  ownerNumber: number | null;
}

export interface TransferDTO {
  ownerNumber: number;
  at: string;
}

export interface ArchivePairDTO extends PairDTO {
  transfers: TransferDTO[];
}

export interface Stats {
  claimed: number;
  remaining: number;
}

export interface SessionState {
  /** Newest first, up to the requested limit. */
  pairs: PairDTO[];
  total: number;
}

export type RollResult =
  | { ok: true; pair: PairDTO }
  | { ok: false; reason: "try_again" };

export type BuyResult =
  | { ok: true; pair: PairDTO }
  | { ok: false; reason: "not_yours" | "already_claimed" | "not_approved" | "sold_out" };

export type ClaimResult =
  | { ok: true; pair: PairDTO; ownerKey: string }
  | { ok: false; reason: "not_yours" | "not_paid" | "already_claimed" };

export type OwnerView =
  | { valid: true; pair: PairDTO; ownerNumber: number }
  | { valid: false };

export type TransferResult =
  | { ok: true; newKey: string; ownerNumber: number }
  | { ok: false };

export interface ArchivePage {
  pairs: ArchivePairDTO[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ExportRow {
  sku: string;
  editionNumber: number | null;
  status: Status;
  silhouette: string;
  finish: string;
  zones: { zone: string; colour: string; hex: string }[];
  name: string;
  story: string;
  readinessNotes: string[];
  createdAt: string;
  claimedAt: string | null;
}
