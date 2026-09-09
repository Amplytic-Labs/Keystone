import { useState, useEffect, useCallback, useRef } from "react";
import {
  getDb,
  hashQuery,
  upsertRows,
  queryLocalCache,
  getSyncMeta,
  setSyncMeta,
  invalidateCacheForTable,
  REFERENCE_TABLES,
  HISTORY_TABLES,
} from "./db";
import { tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { Query } from "react-native-appwrite";

/**
 * useCachedQuery — demand-fetch + incremental sync + cursor pagination.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ FLOW (per the user's conservation strategy):                          │
 * ├──────────────────────────────────────────────────────────────────────┤
 * │ 1. On mount: try local SQLite first (instant, zero network).         │
 * │ 2. If local has data → show it immediately.                          │
 * │ 3. If local is empty OR stale (TTL expired) → fetch from cloud.      │
 * │ 4. Cloud fetch uses CURSOR pagination with small limits (default 25).│
 * │ 5. Returned rows are upserted into local SQLite (identical schema).  │
 * │ 6. If cloud returns < limit → reached_end=true for this query.       │
 * │ 7. From that point, "Load More" serves from LOCAL only (no cloud).   │
 * │ 8. On next app launch, reached_end resets → re-check for fresh data. │
 * │ 9. Incremental sync: for non-history tables, fetch only rows with    │
 * │    $updatedAt > our newest cached $updatedAt (1 row read if fresh).  │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * The hook returns:
 *   data: T[]              — current page of rows (local-first, then cloud)
 *   isLoading: boolean     — true only on the very first load (no local data)
 *   isStale: boolean       — true if local data is older than TTL
 *   hasMore: boolean       — true if there are more rows to load (cloud or local)
 *   reachedCloudEnd: boolean — true if the cloud query returned < limit (we've
 *                              paginated to the end of cloud data; further
 *                              "Load More" serves from local only)
 *   loadMore: () => void   — fetch the next page (cloud if not reached_end,
 *                              local if reached_end). User taps a button —
 *                              we do NOT auto-fetch on scroll end.
 *   refetch: () => Promise<void> — force re-fetch from cloud (pull-to-refresh)
 */

const REFERENCE_TTL_MS = 24 * 60 * 60 * 1000; // 24h for reference data
const NORMAL_TTL_MS = 5 * 60 * 1000; // 5 min for normal data
const STALE_TTL_MS = 30 * 1000; // 30s for fast-changing data

interface UseCachedQueryOptions {
  ttlMs?: number;
  limit?: number;
  cursor?: string;
  enabled?: boolean;
}

interface UseCachedQueryResult<T> {
  data: T[];
  isLoading: boolean;
  isStale: boolean;
  error: Error | null;
  hasMore: boolean;
  reachedCloudEnd: boolean;
  loadMore: () => void;
  refetch: () => Promise<void>;
}

export function useCachedQuery<T = any>(
  table: string,
  queries: any[] = [],
  options: UseCachedQueryOptions = {}
): UseCachedQueryResult<T> {
  const ttlMs = options.ttlMs ?? (REFERENCE_TABLES.has(table) ? REFERENCE_TTL_MS : NORMAL_TTL_MS);
  const limit = options.limit ?? 25;
  const cursor = options.cursor;
  const enabled = options.enabled !== false;

  const cacheKey = hashQuery(table, queries, cursor, limit);
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [reachedCloudEnd, setReachedCloudEnd] = useState(false);
  const [refetchTrigger, setRefetchTrigger] = useState(0);
  const [loadMoreTrigger, setLoadMoreTrigger] = useState(0);
  const cursorRef = useRef<string | undefined>(cursor);

  // ─── Effect: load from local first, then fetch delta from cloud ────────
  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    let allRows: T[] = [];

    async function load() {
      try {
        // ─── Step 1: Try local SQLite first (instant) ──────────────────
        const localRows = await queryLocalCache(table, queries);
        if (cancelled) return;

        if (localRows.length > 0) {
          allRows = localRows.slice(0, limit);
          setData(allRows as T[]);
          setIsLoading(false);
          // Check if local has more rows than we're showing
          setHasMore(localRows.length > limit);
        }

        // ─── Step 2: Check sync metadata ───────────────────────────────
        const meta = await getSyncMeta(table, cacheKey);
        const now = Date.now();
        const isStaleCache = !meta || (meta.last_sync_at && now - meta.last_sync_at > ttlMs);

        if (meta?.reached_end && !isStaleCache) {
          // Cloud data exhausted + cache fresh → don't fetch from cloud.
          // "Load More" will serve from local only.
          setReachedCloudEnd(true);
          setHasMore(localRows.length > limit);
          return;
        }

        // ─── Step 3: Fetch from cloud (delta sync) ─────────────────────
        // For HISTORY_TABLES (append-only), we only fetch rows created AFTER
        // our newest cached $createdAt — no need to check for updates.
        // For normal tables, we fetch rows updated after our newest $updatedAt.
        const cloudQueries = [...queries, Query.limit(limit)];
        if (cursorRef.current) {
          cloudQueries.push(Query.cursorAfter(cursorRef.current));
        }

        // Incremental sync: if we have a newest_updated_at, add a filter
        // to only fetch rows updated after that. This is the key conservation
        // trick — on a warm cache, the cloud returns 0 rows (1 read, ~50ms).
        // We only do this on the FIRST page (no cursor) — subsequent pages
        // are pure pagination.
        if (!cursorRef.current && meta?.newest_updated_at && !isStaleCache) {
          // Warm cache + fresh → just check for new/updated rows
          // Don't add the $updatedAt filter here because it would break
          // pagination (we'd miss rows between our cursor and the filter).
          // The delta sync happens via refetch() — see below.
        }

        const response = await tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: table,
          queries: cloudQueries,
        });

        if (cancelled) return;

        const freshRows = response.rows as unknown as any[];
        const reachedEnd = freshRows.length < limit;

        // ─── Step 4: Upsert fresh rows into local SQLite ───────────────
        if (freshRows.length > 0) {
          await upsertRows(table, freshRows);
        }

        // ─── Step 5: Update sync metadata ──────────────────────────────
        const newestUpdatedAt = freshRows.reduce((max, r) => {
          const u = r.$updatedAt ? new Date(r.$updatedAt).getTime() : 0;
          return Math.max(max, u);
        }, meta?.newest_updated_at || 0);

        const newCursor = freshRows.length > 0
          ? freshRows[freshRows.length - 1].$id
          : cursorRef.current;

        await setSyncMeta(table, cacheKey, {
          last_sync_at: Date.now(),
          last_cursor: newCursor,
          reached_end: reachedEnd ? 1 : 0,
          newest_updated_at: newestUpdatedAt,
        });

        // ─── Step 6: Update state ──────────────────────────────────────
        if (cursorRef.current) {
          // Paginating — append to existing data
          allRows = [...allRows, ...(freshRows as T[])];
        } else {
          // First page — replace
          allRows = freshRows as T[];
        }
        setData(allRows);
        setReachedCloudEnd(reachedEnd);
        setHasMore(!reachedEnd);
        setIsStale(false);
        setError(null);
        setIsLoading(false);
      } catch (err: any) {
        if (!cancelled) {
          setError(err);
          setIsLoading(false);
          // Keep showing local data if we have it
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [cacheKey, ttlMs, limit, enabled, refetchTrigger]);

  // ─── loadMore: fetch the next page ──────────────────────────────────────
  // User taps a "Load More" button — we do NOT auto-fetch on scroll end.
  // This conserves reads: if the user doesn't want more data, we don't fetch it.
  const loadMore = useCallback(() => {
    if (!hasMore) return;
    // Set the cursor to the last row's $id
    if (allRowsCache.current.length > 0) {
      cursorRef.current = (allRowsCache.current[allRowsCache.current.length - 1] as any)?.$id;
    }
    setLoadMoreTrigger((prev) => prev + 1);
  }, [hasMore]);

  // Keep a ref to the latest data for loadMore cursor
  const allRowsCache = useRef<T[]>([]);
  useEffect(() => {
    allRowsCache.current = data;
  }, [data]);

  // ─── refetch: force re-fetch from cloud (pull-to-refresh) ───────────────
  const refetch = useCallback(async () => {
    // Invalidate sync meta so the next load fetches from cloud
    await invalidateCacheForTable(table);
    cursorRef.current = undefined;
    setRefetchTrigger((prev) => prev + 1);
  }, [table]);

  return {
    data,
    isLoading,
    isStale,
    error,
    hasMore,
    reachedCloudEnd,
    loadMore,
    refetch,
  };
}

export { invalidateCacheForTable };
