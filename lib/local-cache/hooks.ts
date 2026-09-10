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
      // Don't bail on isFetchingRef here — the effect may have been triggered
      // by a query change while a previous fetch is in flight. We need the
      // new fetch to proceed. The `cancelled` flag handles cleanup.
      isFetchingRef.current = true;

      try {
        // ─── Step 1: Try local SQLite first (instant) ──────────────────
        const localRows = await queryLocalCache(table, queries);
        if (cancelled) return;

        if (localRows.length > 0) {
          allRowsRef.current = localRows.slice(0, limit) as T[];
          setData(allRowsRef.current);
          // Update in-memory cache for instant screen transitions
          memoryCache.set(cacheKey, { data: allRowsRef.current, ts: Date.now() });
          setIsLoading(false);
          // Check if local has more rows than we're showing
          setHasMore(localRows.length > limit);
        }

        // ─── Step 2: Check sync metadata ───────────────────────────────
        const meta = await getSyncMeta(table, cacheKey);
        const now = Date.now();
        const isStaleCache = !meta?.last_sync_at || (now - meta.last_sync_at > ttlMs);

        if (meta?.reached_end && !isStaleCache) {
          // Cloud data exhausted + cache fresh → don't fetch from cloud.
          // "Load More" will serve from local only.
          setReachedCloudEnd(true);
          setHasMore(localRows.length > limit);
          isFetchingRef.current = false;
          return;
        }

        // ─── Step 3: DELTA SYNC — fetch only rows updated after bookmark ─
        // Per "The Art of Caching" blog: instead of re-fetching all rows
        // when TTL expires, ask the cloud ONLY for rows where $updatedAt >
        // our newest cached $updatedAt (the bookmark). If nothing comes
        // back, we're fully caught up — render from local, zero wasted
        // reads on unchanged rows.
        //
        // We only do delta sync on the FIRST page (no cursor). Pagination
        // (loadMore) fetches the next page normally.
        const cloudQueries = [...queries.filter((q: any) => { try { return JSON.parse(q).method !== "limit"; } catch { return true; } }), Query.limit(limit)];

        // If we have a bookmark, add the delta filter to only fetch
        // changed/new rows. This is the key conservation trick.
        if (meta?.newest_updated_at && !cursorRef.current) {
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

        // ─── Delta sync result: if we used a bookmark filter and got
        // fewer rows than the limit, we're fully caught up. Mark
        // reached_end so future loads serve from local only.
        // If we DIDN'T use a bookmark (first ever sync), use the
        // traditional reachedEnd check (rows < limit).
        const usedBookmark = !!meta?.newest_updated_at && !cursorRef.current;
        const reachedEnd = usedBookmark
          ? freshRows.length < limit  // delta sync: < limit means caught up
          : freshRows.length < limit; // first sync: < limit means no more pages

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
          : undefined;

        await setSyncMeta(table, cacheKey, {
          last_sync_at: Date.now(),
          last_cursor: newCursor,
          reached_end: reachedEnd ? 1 : 0,
          newest_updated_at: newestUpdatedAt,
        });

        // ─── Step 6: Render from LOCAL MIRROR (not from wire) ──────────
        // Per "The Art of Caching" blog: after upserting fresh rows into
        // the local mirror, re-query the local mirror to get the complete
        // result set (existing rows + fresh rows). This ensures the UI
        // always shows data from the local mirror, not from whatever just
        // came off the wire. Delta sync may return only 1-2 changed rows,
        // but the UI should show all 25 rows from local.
        const updatedLocalRows = await queryLocalCache(table, queries);
        cursorRef.current = newCursor;
        allRowsRef.current = (updatedLocalRows.slice(0, limit) || []) as T[];
        setData(allRowsRef.current);
        // Update in-memory cache for instant screen transitions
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
