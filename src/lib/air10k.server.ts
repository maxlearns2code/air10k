// Server-only: every read and write of Air10K data. The tables are closed to the browser,
// so the functions here decide what each caller may see and do.

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import type { Database, Json } from "@/integrations/supabase/types";

import {
  EDITION_CAP,
  STATUSES,
  colourAt,
  getCategory,
  getFinish,
  isCategoryKey,
  type CategoryKey,
  type Status,
} from "./air10k/catalog";
import {
  canTag,
  comboId,
  editionName,
  editionStory,
  isExportable,
  isValidZones,
  pairsRemaining,
  readinessNotes,
  rollEdition,
  type Edition,
} from "./air10k/rules";
import type {
  ArchivePage,
  ArchivePairDTO,
  ClaimResult,
  ExportRow,
  OwnerView,
  PairDTO,
  RollResult,
  SessionState,
  Stats,
  TransferResult,
} from "./air10k/types";

type PairRow = Database["public"]["Tables"]["pairs"]["Row"];
const PAIR_COLUMNS =
  "id, combo_id, category, zones, finish, name, story, status, created_at, edition_number, claimed_at, owner_number";
type PublicPairRow = Pick<
  PairRow,
  | "id"
  | "combo_id"
  | "category"
  | "zones"
  | "finish"
  | "name"
  | "story"
  | "status"
  | "created_at"
  | "edition_number"
  | "claimed_at"
  | "owner_number"
>;

function toDTO(row: PublicPairRow): PairDTO {
  if (!isCategoryKey(row.category) || !isValidZones(row.zones)) {
    throw new Error(`Stored pair ${row.id} is malformed`);
  }
  const status = STATUSES.find((s) => s === row.status) ?? "draft";
  return {
    id: row.id,
    comboId: row.combo_id,
    category: row.category,
    zones: row.zones,
    finish: getFinish(row.finish).key,
    name: row.name,
    story: row.story,
    status,
    createdAt: row.created_at,
    editionNumber: row.edition_number,
    claimedAt: row.claimed_at,
    ownerNumber: row.owner_number,
  };
}

async function toDTOs(rows: PublicPairRow[]): Promise<PairDTO[]> {
  // Studio drawings come directly from these locked specs, not stored image URLs.
  return rows.map(toDTO);
}

// --- Countdown ------------------------------------------------------------

export async function readStats(): Promise<Stats> {
  const { count, error } = await supabaseAdmin
    .from("pairs")
    .select("id", { count: "exact", head: true })
    .eq("status", "bought");
  if (error) throw error;
  const claimed = Math.min(count ?? 0, EDITION_CAP);
  return { claimed, remaining: pairsRemaining(claimed) };
}

// --- Customer session -----------------------------------------------------

export async function readSession(sessionId: string, limit: number): Promise<SessionState> {
  const { data, count, error } = await supabaseAdmin
    .from("pairs")
    .select(PAIR_COLUMNS, { count: "exact" })
    .eq("session_id", sessionId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })
    .range(0, Math.max(1, limit) - 1);
  if (error) throw error;
  return { pairs: await toDTOs(data ?? []), total: count ?? 0 };
}

function random(): number {
  const buffer = new Uint32Array(1);
  crypto.getRandomValues(buffer);
  return (buffer[0] ?? 0) / 2 ** 32;
}

export async function rollForSession(sessionId: string, category: CategoryKey): Promise<RollResult> {
  // Rules only: a valid colourway that no one has rolled before, with its SKU, name and
  // story. No AI is involved in a roll.
  let edition: Edition | null = null;
  for (let attempt = 0; attempt < 6 && !edition; attempt += 1) {
    const candidate = rollEdition(category, new Set(), random);
    if (!candidate) continue;
    const existing = await supabaseAdmin
      .from("pairs")
      .select("id", { count: "exact", head: true })
      .eq("combo_id", comboId(candidate));
    if (existing.error) throw existing.error;
    if ((existing.count ?? 0) === 0) edition = candidate;
  }
  if (!edition) return { ok: false, reason: "try_again" };

  const saved = await supabaseAdmin.rpc("roll_pair", {
    p_session: sessionId,
    p_combo: comboId(edition),
    p_category: edition.category,
    p_zones: edition.zones as unknown as Json,
    p_finish: edition.finish,
    p_name: editionName(edition),
    p_story: editionStory(edition),
  });
  if (saved.error) throw saved.error;
  const result = saved.data as { error?: string; pair_id?: string } | null;
  if (!result?.pair_id) return { ok: false, reason: "try_again" };

  const row = await supabaseAdmin.from("pairs").select(PAIR_COLUMNS).eq("id", result.pair_id).single();
  if (row.error) throw row.error;
  return { ok: true, pair: toDTO(row.data) };
}

// --- Ownership keys -------------------------------------------------------

function newOwnerKey(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hashKey(key: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export async function claimForSession(sessionId: string, pairId: string): Promise<ClaimResult> {
  const ownerKey = newOwnerKey();
  const claimed = await supabaseAdmin.rpc("claim_pair", {
    p_pair: pairId,
    p_session: sessionId,
    p_key_hash: await hashKey(ownerKey),
  });
  if (claimed.error) throw claimed.error;
  const result = claimed.data as { error?: string; edition_number?: number } | null;
  if (!result || result.error) {
    const reason = result?.error;
    if (reason === "already_claimed" || reason === "not_approved" || reason === "sold_out") {
      return { ok: false, reason };
    }
    return { ok: false, reason: "not_yours" };
  }
  const row = await supabaseAdmin.from("pairs").select(PAIR_COLUMNS).eq("id", pairId).single();
  if (row.error) throw row.error;
  const [pair] = await toDTOs([row.data]);
  if (!pair) throw new Error("Claimed pair not found");
  return { ok: true, pair, ownerKey };
}

export async function readOwnerView(editionNumber: number, key: string | undefined): Promise<OwnerView> {
  if (!key) return { valid: false };
  const row = await supabaseAdmin
    .from("pairs")
    .select(`${PAIR_COLUMNS}, owner_key_hash`)
    .eq("edition_number", editionNumber)
    .maybeSingle();
  if (row.error) throw row.error;
  if (!row.data?.owner_key_hash || row.data.owner_key_hash !== (await hashKey(key))) {
    return { valid: false };
  }
  const [pair] = await toDTOs([row.data]);
  if (!pair) return { valid: false };
  return { valid: true, pair, ownerNumber: row.data.owner_number ?? 1 };
}

export async function transferEdition(editionNumber: number, key: string): Promise<TransferResult> {
  const newKey = newOwnerKey();
  const moved = await supabaseAdmin.rpc("transfer_ownership", {
    p_edition: editionNumber,
    p_old_hash: await hashKey(key),
    p_new_hash: await hashKey(newKey),
  });
  if (moved.error) throw moved.error;
  const result = moved.data as { error?: string; owner_number?: number } | null;
  if (!result || result.error || !result.owner_number) return { ok: false };
  return { ok: true, newKey, ownerNumber: result.owner_number };
}

// --- Archive --------------------------------------------------------------

export const ARCHIVE_PAGE_SIZE = 24;

export async function readArchive(input: {
  category?: CategoryKey | undefined;
  status?: Status | undefined;
  page: number;
}): Promise<ArchivePage> {
  const page = Math.max(1, Math.floor(input.page));
  let query = supabaseAdmin.from("pairs").select(PAIR_COLUMNS, { count: "exact" });
  if (input.category) query = query.eq("category", input.category);
  if (input.status) query = query.eq("status", input.status);
  const from = (page - 1) * ARCHIVE_PAGE_SIZE;
  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })
    .range(from, from + ARCHIVE_PAGE_SIZE - 1);
  if (error) throw error;
  const rows = data ?? [];
  const dtos = await toDTOs(rows);
  const claimedIds = rows.filter((r) => r.edition_number !== null).map((r) => r.id);
  const transfersByPair = new Map<string, { ownerNumber: number; at: string }[]>();
  if (claimedIds.length > 0) {
    const transfers = await supabaseAdmin
      .from("ownership_transfers")
      .select("pair_id, owner_number, created_at")
      .in("pair_id", claimedIds)
      .order("owner_number", { ascending: true });
    if (transfers.error) throw transfers.error;
    for (const t of transfers.data ?? []) {
      const list = transfersByPair.get(t.pair_id) ?? [];
      list.push({ ownerNumber: t.owner_number, at: t.created_at });
      transfersByPair.set(t.pair_id, list);
    }
  }
  const pairs: ArchivePairDTO[] = dtos.map((p) => ({
    ...p,
    transfers: transfersByPair.get(p.id) ?? [],
  }));
  return { pairs, total: count ?? 0, page, pageSize: ARCHIVE_PAGE_SIZE };
}

export async function tagPair(pairId: string, status: Status): Promise<{ ok: boolean }> {
  // Bought is never set by hand and a bought pair is never changed.
  if (!canTag("draft", status)) return { ok: false };
  const { data, error } = await supabaseAdmin
    .from("pairs")
    .update({ status })
    .eq("id", pairId)
    .neq("status", "bought")
    .select("id");
  if (error) throw error;
  return { ok: (data ?? []).length > 0 };
}

export async function readExport(): Promise<ExportRow[]> {
  const rows: ExportRow[] = [];
  const size = 500;
  for (let from = 0; ; from += size) {
    const { data, error } = await supabaseAdmin
      .from("pairs")
      .select(PAIR_COLUMNS)
      .in("status", ["approved", "bought"])
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .range(from, from + size - 1);
    if (error) throw error;
    const batch = data ?? [];
    for (const row of batch) {
      const pair = toDTO(row);
      if (!isExportable(pair.status)) continue;
      const category = getCategory(pair.category);
      rows.push({
        sku: pair.comboId,
        editionNumber: pair.editionNumber,
        status: pair.status,
        silhouette: category.name,
        finish: getFinish(pair.finish).name,
        zones: category.zoneLabels.map((zone, i) => {
          const colour = colourAt(pair.zones[i] ?? 1);
          return { zone, colour: colour.name, hex: colour.hex };
        }),
        name: pair.name,
        story: pair.story,
        readinessNotes: readinessNotes(pair),
        createdAt: pair.createdAt,
        claimedAt: pair.claimedAt,
      });
    }
    if (batch.length < size) break;
  }
  return rows;
}
