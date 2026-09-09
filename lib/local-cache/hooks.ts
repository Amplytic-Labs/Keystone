import { useState, useEffect, useCallback } from "react";
import { getDb, hashQuery, invalidateCacheForTable } from "./db";
import { tablesDB, DATABASE_ID } from "@/components/common/SessionProvider";
import { Query } from "react-native-appwrite";

interface UseCachedQueryResult<T> {
  data: T[];
  isLoading: boolean;
  isStale: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  loadMore: () => void;
  hasMore: boolean;
}

export function useCachedQuery<T = any>(
  table: string,
  queries: any[] = [],
  options: {
    ttlMs?: number;
    cursor?: string;
    limit?: number;
    enabled?: boolean;
  } = {}
): UseCachedQueryResult<T> {
  const ttlMs = options.ttlMs ?? 60_000;
  const limit = options.limit ?? 25;
  const cursor = options.cursor;
  const enabled = options.enabled !== false;

  const cacheKey = hashQuery(table, queries, cursor, limit);
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [nextCursor, setNextCursor] = useState<string | undefined>(undefined);
  const [refetchTrigger, setRefetchTrigger] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        const db = await getDb();

        // Step 1: check cache for this query
        const cached = await db.getFirstAsync<{ row_ids: string; cached_at: number }>(
          "SELECT row_ids, cached_at FROM cached_queries WHERE cache_key = ?",
          [cacheKey]
        );

        let cachedRows: T[] = [];
        if (cached) {
          const rowIds = JSON.parse(cached.row_ids) as string[];
          if (rowIds.length > 0) {
            const placeholders = rowIds.map(() => "?").join(",");
            const rows = await db.getAllAsync<{ data: string }>(
              `SELECT data FROM cached_rows WHERE table_name = ? AND row_id IN (${placeholders})`,
              [table, ...rowIds]
            );
            cachedRows = rows.map((r) => JSON.parse(r.data) as T);
          }
          if (!cancelled) {
            setData(cachedRows);
            setIsLoading(false);
            setIsStale(Date.now() - cached.cached_at > ttlMs);
          }
        } else {
          if (!cancelled) setIsLoading(true);
        }

        // Step 2: decide whether to fetch from Appwrite
        const shouldFetch = !cached || Date.now() - cached.cached_at > ttlMs;
        if (!shouldFetch) return;

        // Step 3: fetch from Appwrite with cursor pagination
        const appwriteQueries = [
          ...queries,
          Query.limit(limit),
          ...(cursor ? [Query.cursorAfter(cursor)] : []),
        ];

        const response = await tablesDB.listRows({ databaseId: DATABASE_ID, tableId: table, queries: appwriteQueries });

        if (cancelled) return;

        const freshRows = response.rows as unknown as T[];
        const freshRowIds = (response.rows as any[]).map((r) => r.$id);

        // Step 4: write rows to cache — batch in a SINGLE SQLite transaction.
        // Previously this was N sequential db.runAsync calls (one per row),
        // each with its own implicit transaction. For a 25-row page that was
        // 25 disk syncs. Wrapping in db.withTransactionAsync (or a manual
        // BEGIN/COMMIT) makes it 1 sync — 10-50× faster on cold cache.
        // Note: this is local SQLite, not Appwrite quota — but the speedup
        // matters for perceived load time.
        const nowMs = Date.now();
        try {
          await db.execAsync("BEGIN TRANSACTION");
          for (const row of response.rows) {
            await db.runAsync(
              "INSERT OR REPLACE INTO cached_rows (table_name, row_id, data, cached_at) VALUES (?, ?, ?, ?)",
              [table, (row as any).$id, JSON.stringify(row), nowMs]
            );
          }
          await db.execAsync("COMMIT");
        } catch (txErr) {
          // Rollback on failure — non-critical, the query cache write below
          // still happens independently.
          try { await db.execAsync("ROLLBACK"); } catch {}
        }

        // Step 5: write query result to cache
        await db.runAsync(
          "INSERT OR REPLACE INTO cached_queries (cache_key, table_name, query_json, row_ids, total_count, cached_at) VALUES (?, ?, ?, ?, ?, ?)",
          [cacheKey, table, JSON.stringify(queries), JSON.stringify(freshRowIds), response.total, nowMs]
        );

        // Step 6: update React state
        setData(freshRows);
        setIsStale(false);
        setError(null);
        setHasMore(freshRows.length === limit);
        setNextCursor(
          freshRows.length > 0
            ? (freshRows[freshRows.length - 1] as any)?.$id
            : undefined
        );
      } catch (err: any) {
        if (!cancelled) {
          setError(err);
          setIsLoading(false);
          // If we had cached data, keep showing it (don't clear).
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [cacheKey, ttlMs, limit, cursor, enabled, refetchTrigger]);

  const refetch = useCallback(async () => {
    try {
      const db = await getDb();
      await db.runAsync("DELETE FROM cached_queries WHERE cache_key = ?", [cacheKey]);
    } catch {}
    setRefetchTrigger((prev) => prev + 1);
  }, [cacheKey]);

  const loadMore = useCallback(() => {
    // The consumer sets cursor state to nextCursor, which triggers a new hook instance.
    // This is just a placeholder — the actual loadMore is handled by the consumer.
  }, []);

  return { data, isLoading, isStale, error, refetch, loadMore, hasMore };
}

export { invalidateCacheForTable };
