import { queryOptions } from "@tanstack/react-query";

import type { CategoryKey, Status } from "./catalog";
import { readArchive, readOwnerView, readSession, readStats } from "./local-store";

export const statsQuery = queryOptions({
  queryKey: ["air10k", "stats"],
  queryFn: () => readStats(),
});

export const sessionQuery = (sessionId: string, limit: number) =>
  queryOptions({
    queryKey: ["air10k", "session", sessionId, limit],
    queryFn: () => readSession(sessionId, limit),
    placeholderData: (previous) => previous,
  });

export const archiveQuery = (filters: {
  category?: CategoryKey | undefined;
  status?: Status | undefined;
  page: number;
}) =>
  queryOptions({
    queryKey: ["air10k", "archive", filters.category ?? "all", filters.status ?? "all", filters.page],
    queryFn: () =>
      readArchive({
        page: filters.page,
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      }),
  });

export const ownerQuery = (editionNumber: number, key: string | undefined) =>
  queryOptions({
    queryKey: ["air10k", "owner", editionNumber, key ?? ""],
    queryFn: () => readOwnerView(editionNumber, key),
  });
