import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { CATEGORY_KEYS } from "./air10k/catalog";
import {
  claimForSession,
  readArchive,
  readExport,
  readOwnerView,
  readSession,
  readStats,
  rollForSession,
  tagPair,
  transferEdition,
} from "./air10k.server";

// No sign-in in this prototype: these functions are public. Each one validates its input
// and the database enforces unique SKUs, the approval gate and the 10,000 cap.

const sessionId = z.uuid();
const pairId = z.uuid();
const category = z.enum(CATEGORY_KEYS);
const editionNumber = z.number().int().min(1).max(10_000);
const ownerKey = z.string().regex(/^[0-9a-f]{48}$/);

export const getStats = createServerFn({ method: "GET" }).handler(() => readStats());

export const getSession = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ sessionId, limit: z.number().int().min(1).max(200) }).parse(d))
  .handler(({ data }) => readSession(data.sessionId, data.limit));

export const rollEditionFn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ sessionId, category }).parse(d))
  .handler(({ data }) => rollForSession(data.sessionId, data.category));

export const claimEditionFn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ sessionId, pairId }).parse(d))
  .handler(({ data }) => claimForSession(data.sessionId, data.pairId));

export const getArchive = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({
        category: category.optional(),
        status: z.enum(["draft", "flagged", "approved", "bought"]).optional(),
        page: z.number().int().min(1).max(10_000),
      })
      .parse(d),
  )
  .handler(({ data }) =>
    readArchive({ category: data.category, status: data.status, page: data.page }),
  );

export const tagPairFn = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ pairId, status: z.enum(["draft", "flagged", "approved"]) }).parse(d),
  )
  .handler(({ data }) => tagPair(data.pairId, data.status));

export const getExport = createServerFn({ method: "GET" }).handler(() => readExport());

export const getOwnerView = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ editionNumber, key: z.string().max(100).optional() }).parse(d))
  .handler(({ data }) =>
    readOwnerView(data.editionNumber, data.key && ownerKey.safeParse(data.key).success ? data.key : undefined),
  );

export const transferOwnershipFn = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ editionNumber, key: ownerKey }).parse(d))
  .handler(({ data }) => transferEdition(data.editionNumber, data.key));
