import { queryOptions } from "@tanstack/react-query";

import { getArchive, getOwnerView, getSession, getStats } from "../air10k.functions";
import type { CategoryKey, Status } from "./catalog";

export const statsQuery = queryOptions({
  queryKey: ["air10k", "stats"],
  queryFn: () => getStats(),
  refetchInterval: 5_000,
});

export const sessionQuery = (sessionId: string, limit: number) =>
  queryOptions({
    queryKey: ["air10k", "session", sessionId, limit],
    queryFn: () => getSession({ data: { sessionId, limit } }),
    refetchInterval: 5_000,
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
      getArchive({
        data: {
          page: filters.page,
          ...(filters.category ? { category: filters.category } : {}),
          ...(filters.status ? { status: filters.status } : {}),
        },
      }),
    refetchInterval: 8_000,
  });

export const ownerQuery = (editionNumber: number, key: string | undefined) =>
  queryOptions({
    queryKey: ["air10k", "owner", editionNumber, key ?? ""],
    queryFn: () => getOwnerView({ data: { editionNumber, ...(key ? { key } : {}) } }),
  });
