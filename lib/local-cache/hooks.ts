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
 * useCachedQuery — demand-fetch + incremental sync + Load More button pagination.
 *
 * ┌──────────────────────────────────────────────────────────────────────┐
 * │ FLOW (per the user's conservation strategy):                          │
 * ├──────────────────────────────────────────────────────────────────────┤
 * │ 1. On mount: try local SQLite first (instant, zero network).         │
 * │ 2. If local has data → show it immediately.                          │
 * │ 3. If local is empty OR stale (TTL expired) → fetch from cloud.      │
 * │ 4. Cloud fetch uses CURSOR pagination with small limits (default 25).│
 * │ 5. Returned rows are upserted into local SQLite (identical schema).  │
 * │ 6. If cloud returns < limit → reachedCloudEnd=true for this query.   │
 * │ 7. From that point, "Load More" serves from LOCAL only (no cloud).   │
 * │ 8. On next app launch, reachedCloudEnd resets → re-check for fresh   │
 * │    data via incremental sync (fetch rows with $updatedAt > newest).  │
 * │ 9. HISTORY_TABLES use INSERT OR IGNORE — no wasted writes on         │
 *    unchanged rows.                                                     │
 * └──────────────────────────────────────────────────────────────────────┘
 *
 * The hook returns:
 *   data: T[]              — current page of rows (local-first, then cloud)
 *   isLoading: boolean     — true only on the very first load (no local data)
 *   isStale: boolean       — true if local data is older than TTL
 *   hasMore: boolean       — true if there are more rows to load
 *   reachedCloudEnd: boolean — true if cloud query returned < limit
 *   loadMore: () => void   — fetch next page. User taps a button — we do NOT
 *                              auto-fetch on scroll end (conserves reads).
 *   refetch: () => Promise<void> — force re-fetch from cloud (pull-to-refresh)
 */

const REFERENCE_TTL_MS = 24 * 60 * 60 * 1000; // 24h for reference data
const NORMAL_TTL_MS = 5 * 60 * 1000; // 5 min for normal data

interface UseCachedQueryOptions {
  ttlMs?: number;
  limit?: number;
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

// Module-level in-memory cache for instant screen transitions.
// When a screen unmounts (user switches tabs), its data stays in memory.
// When the screen re-mounts, useCachedQuery returns the cached data
// SYNCHRONOUSLY on the first render — no spinner flash.
// The SQLite + cloud fetch still happens in the background, but the UI
// renders immediately with the in-memory cache.
const memoryCache = new Map<string, { data: any[]; ts: number }>();

export function useCachedQuery<T = any>(
  table: string,
  queries: any[] = [],
  options: UseCachedQueryOptions = {}
): UseCachedQueryResult<T> {
  const ttlMs = options.ttlMs ?? (REFERENCE_TABLES.has(table) ? REFERENCE_TTL_MS : NORMAL_TTL_MS);
  const limit = options.limit ?? 25;
  const enabled = options.enabled !== false;

  const cacheKey = hashQuery(table, queries, undefined, limit);
  // Initialize state from in-memory cache if available — this makes
  // screen transitions instant (no spinner flash when switching tabs).
  const memCached = memoryCache.get(cacheKey);
  const [data, setData] = useState<T[]>(memCached ? memCached.data : []);
  // Only show loading spinner if we have NO data (not even from memory cache)
  const [isLoading, setIsLoading] = useState(!memCached);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [reachedCloudEnd, setReachedCloudEnd] = useState(false);

  // Track pagination state in refs (don't trigger re-renders)
  const cursorRef = useRef<string | undefined>(undefined); // cloud cursor
  const allRowsRef = useRef<T[]>([]); // all rows loaded so far (local + cloud)
  const isFetchingRef = useRef(false); // prevent concurrent fetches
  // Use STATE (not ref) for refetch counter so that incrementing it
  // triggers a re-render AND re-runs the effect below.
  const [refetchCounter, setRefetchCounter] = useState(0);

  // ─── Effect: load from local first, then fetch delta from cloud ────────
  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    // CRITICAL: Reset pagination state when the query changes (filter/search/
    // category tab switch). Without this, cursorRef stays set from the old
    // query and step 3 below bails out at "if (cursorRef.current) return",
    // so the new query never fetches from cloud — user sees stale data.
    cursorRef.current = undefined;
    allRowsRef.current = [];

    let cancelled = false;

    async function load() {
      isFetchingRef.current = true;

      try {
        // ─── Step 1: Show local data as PLACEHOLDER (if available) ──────
        // This prevents a blank screen while waiting for cloud. The user
        // sees their last-known data immediately, then it updates when
        // the cloud response arrives. This is NOT the primary data source —
        // it's just a placeholder so the screen isn't empty.
        const localRows = await queryLocalCache(table, queries);
        if (cancelled) return;

        // isStale is true while we're showing local placeholder data and
        // waiting for the cloud response. It becomes false once the cloud
        // response arrives and we've updated the local mirror.
        if (localRows.length > 0) {
          allRowsRef.current = localRows.slice(0, limit) as T[];
          setData(allRowsRef.current);
          memoryCache.set(cacheKey, { data: allRowsRef.current, ts: Date.now() });
          setIsLoading(false);
          setHasMore(localRows.length > limit);
          setIsStale(true); // Showing placeholder — cloud fetch in progress
        }

        // ─── Step 2: ALWAYS fetch from cloud (delta sync) ──────────────
        // The cloud is the PRIMARY source of truth. We ALWAYS call it on
        // every screen visit — not just when TTL expires. This ensures
        // users see fresh data without having to pull-to-refresh.
        //
        // Delta sync: if we have a bookmark (newest_updated_at from a
        // previous sync), we only fetch rows changed since that bookmark.
        // This is the conservation trick — on a warm cache, the cloud
        // returns 0-2 rows (just what changed), not all 25.
        const meta = await getSyncMeta(table, cacheKey);

        const cloudQueries = [...queries.filter((q: any) => { try { return JSON.parse(q).method !== "limit"; } catch { return true; } }), Query.limit(limit)];

        // Add delta filter if we have a bookmark
        if (meta?.newest_updated_at) {
          const bookmarkIso = new Date(meta.newest_updated_at).toISOString();
          cloudQueries.push(Query.greaterThan("$updatedAt", bookmarkIso));
        }

        const response = await tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: table,
          queries: cloudQueries,
        });

        if (cancelled) return;

        const freshRows = response.rows as unknown as any[];

        // ─── Step 3: Upsert fresh rows into local SQLite ───────────────
        if (freshRows.length > 0) {
          await upsertRows(table, freshRows);
        }

        // ─── Step 4: Determine if we've reached the end of cloud data ──
        // If delta sync returned < limit rows, we're caught up — there are
        // no more new/changed rows. Future "Load More" serves from local.
        // If this is the first sync (no bookmark), < limit means no more pages.
        const usedBookmark = !!meta?.newest_updated_at;
        const reachedEnd = freshRows.length < limit;

        // ─── Step 5: Update sync metadata ──────────────────────────────
        const newestUpdatedAt = freshRows.reduce((max, r) => {
          const u = r.$updatedAt ? new Date(r.$updatedAt).getTime() : 0;
          return Math.max(max, u);
        }, meta?.newest_updated_at || 0);

        const newCursor = freshRows.length > 0
          ? freshRows[freshRows.length - 1].$id
          : undefined;

        await setSyncMeta(table, cacheKey, {
          last_sync_at: Date.now(),
          last_cursor: newCursor,
          reached_end: reachedEnd ? 1 : 0,
          newest_updated_at: newestUpdatedAt,
        });

        // ─── Step 6: Render from LOCAL MIRROR (cloud + local merged) ───
        // After upserting fresh rows, re-query local to get the complete
        // result set. The UI always shows from local — which now contains
        // both the old cached rows AND the fresh cloud rows.
        const updatedLocalRows = await queryLocalCache(table, queries);
        cursorRef.current = newCursor;
        allRowsRef.current = (updatedLocalRows.slice(0, limit) || []) as T[];
        setData(allRowsRef.current);
        memoryCache.set(cacheKey, { data: allRowsRef.current, ts: Date.now() });
        setReachedCloudEnd(reachedEnd);
        setHasMore(updatedLocalRows.length > limit || !reachedEnd);
        setIsStale(false);
        setError(null);
        setIsLoading(false);
      } catch (err: any) {
        if (!cancelled) {
          setError(err);
          setIsLoading(false);
          // Keep showing local data if we have it
        }
      } finally {
        isFetchingRef.current = false;
      }
    }

    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cacheKey, ttlMs, limit, enabled, refetchCounter]);

  // ─── loadMore: fetch the next page (user taps "Load More" button) ───────
  // Does NOT auto-fetch on scroll end — conserves reads.
  const loadMore = useCallback(() => {
    if (isFetchingRef.current) return;
    if (!hasMore) return;

    if (reachedCloudEnd) {
      // Cloud exhausted — serve from LOCAL cache only (zero network)
      // Use a large limit to fetch ALL local rows, then slice for the next page.
      // We can't use the normal `queries` array directly because it contains
      // Query.limit(25) which caps the local query at 26 rows.
      // Instead, we strip the limit from queries and use our own large limit.
      (async () => {
        try {
          const offset = allRowsRef.current.length;
          // Strip any existing Query.limit from the queries, then add a large one
          const queriesWithoutLimit = queries.filter((q: any) => {
            if (typeof q !== "string") return true;
            try {
              const parsed = JSON.parse(q);
              return parsed.method !== "limit";
            } catch {
              return true;
            }
          });
          // Use a generous limit — local SQLite is fast even with 10k rows
          const allLocal = await queryLocalCache(table, [...queriesWithoutLimit, Query.limit(10000)]);
          const nextPage = allLocal.slice(offset, offset + limit);
          if (nextPage.length > 0) {
            allRowsRef.current = [...allRowsRef.current, ...(nextPage as T[])];
            setData(allRowsRef.current);
            setHasMore(allLocal.length > offset + limit);
          } else {
            setHasMore(false);
          }
        } catch {}
      })();
      return;
    }

    // Cloud not exhausted — fetch next page from cloud
    (async () => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      try {
        const cloudQueries = [...queries.filter((q: any) => { try { return JSON.parse(q).method !== "limit"; } catch { return true; } }), Query.limit(limit)];
        if (cursorRef.current) {
          cloudQueries.push(Query.cursorAfter(cursorRef.current));
        }
        const response = await tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: table,
          queries: cloudQueries,
        });
        const freshRows = response.rows as unknown as any[];
        const reachedEnd = freshRows.length < limit;

        if (freshRows.length > 0) {
          await upsertRows(table, freshRows);
        }

        cursorRef.current = freshRows.length > 0
          ? freshRows[freshRows.length - 1].$id
          : cursorRef.current;

        await setSyncMeta(table, cacheKey, {
          last_cursor: cursorRef.current,
          reached_end: reachedEnd ? 1 : 0,
        });

        allRowsRef.current = [...allRowsRef.current, ...(freshRows as T[])];
        setData(allRowsRef.current);
        setReachedCloudEnd(reachedEnd);
        setHasMore(!reachedEnd);
      } catch (err: any) {
        setError(err);
      } finally {
        isFetchingRef.current = false;
      }
    })();
  }, [hasMore, reachedCloudEnd, table, queries, limit, cacheKey]);

  // ─── refetch: force re-fetch from cloud (pull-to-refresh) ───────────────
  const refetch = useCallback(async () => {
    // Invalidate sync meta so the next load fetches from cloud
    await invalidateCacheForTable(table);
    cursorRef.current = undefined;
    allRowsRef.current = [];
    setHasMore(false);
    setReachedCloudEnd(false);
    setIsLoading(true);
    // Clear memory cache so we don't show stale data during refetch
    memoryCache.delete(cacheKey);
    // Use setState (not ref) so the effect re-runs
    setRefetchCounter((prev) => prev + 1);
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
