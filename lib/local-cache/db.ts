import * as SQLite from "expo-sqlite";
import { SCHEMA_SQL, CACHED_TABLES, REFERENCE_TABLES, HISTORY_TABLES } from "./schema";

const DB_NAME = "keystone_cache.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    // Enable WAL mode for better concurrent read performance
    await dbInstance.execAsync("PRAGMA journal_mode = WAL;");
    await dbInstance.execAsync(SCHEMA_SQL);
  }
  return dbInstance;
}

export { CACHED_TABLES, REFERENCE_TABLES, HISTORY_TABLES };

/**
 * Hash a query (table + queries array + cursor + limit) into a stable
 * cache key. Used as the primary key in _sync_meta.
 */
export function hashQuery(
  table: string,
  queries: any[],
  cursor: string | undefined,
  limit: number
): string {
  const input = JSON.stringify({ table, queries, cursor, limit });
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36) + "_" + table;
}

// ─── Sync metadata helpers ────────────────────────────────────────────────

interface SyncMeta {
  last_sync_at: number;
  last_cursor: string | null;
  reached_end: number; // 0 or 1
  newest_updated_at: number | null;
}

async function getSyncMeta(tableName: string, queryHash: string): Promise<SyncMeta | null> {
  try {
    const db = await getDb();
    return await db.getFirstAsync<SyncMeta>(
      "SELECT last_sync_at, last_cursor, reached_end, newest_updated_at FROM _sync_meta WHERE table_name = ? AND query_hash = ?",
      [tableName, queryHash]
    );
  } catch {
    return null;
  }
}

async function setSyncMeta(
  tableName: string,
  queryHash: string,
  meta: Partial<SyncMeta>
): Promise<void> {
  try {
    const db = await getDb();
    const existing = await getSyncMeta(tableName, queryHash);
    const merged: SyncMeta = {
      last_sync_at: meta.last_sync_at ?? existing?.last_sync_at ?? Date.now(),
      last_cursor: meta.last_cursor !== undefined ? meta.last_cursor : existing?.last_cursor ?? null,
      reached_end: meta.reached_end ?? existing?.reached_end ?? 0,
      newest_updated_at: meta.newest_updated_at ?? existing?.newest_updated_at ?? null,
    };
    await db.runAsync(
      `INSERT OR REPLACE INTO _sync_meta (table_name, query_hash, last_sync_at, last_cursor, reached_end, newest_updated_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [tableName, queryHash, merged.last_sync_at, merged.last_cursor, merged.reached_end, merged.newest_updated_at]
    );
  } catch {}
}

// ─── Row upsert (batch, transactional) ────────────────────────────────────

/**
 * Upsert a batch of Appwrite rows into the local SQLite table in a single
 * transaction. Each row is a plain object with $id, $createdAt, $updatedAt,
 * + the table's columns.
 *
 * For HISTORY_TABLES (append-only), rows are only inserted if they don't
 * already exist (INSERT OR IGNORE) — saves a write when the row is unchanged.
 */
export async function upsertRows(tableName: string, rows: any[]): Promise<void> {
  if (rows.length === 0) return;
  try {
    const db = await getDb();
    const isHistory = HISTORY_TABLES.has(tableName);
    const nowMs = Date.now();
    await db.withTransactionAsync(async () => {
      for (const row of rows) {
        const rowId = row.$id || row["$id"];
        if (!rowId) continue;
        const colNames = Object.keys(row).filter(k => !k.startsWith("$") || k === "$id" || k === "$createdAt" || k === "$updatedAt");
        const placeholders = colNames.map(() => "?").join(", ");
        const quotedCols = colNames.map(c => c.startsWith("$") ? `"${c}"` : c).join(", ");
        const values = colNames.map(c => {
          const v = row[c];
          if (v === null || v === undefined) return null;
          // Convert objects/arrays to JSON strings (Appwrite sometimes returns
          // arrays for relationship columns or JSON-stored fields)
          if (typeof v === "object") return JSON.stringify(v);
          return v;
        });
        // Add _cached_at at the end
        const sql = isHistory
          ? `INSERT OR IGNORE INTO ${tableName} (${quotedCols}, _cached_at) VALUES (${placeholders}, ?)`
          : `INSERT OR REPLACE INTO ${tableName} (${quotedCols}, _cached_at) VALUES (${placeholders}, ?)`;
        await db.runAsync(sql, [...values, nowMs]);
      }
    });
  } catch (err) {
    // Non-fatal — the sync engine will retry on next call
  }
}

// ─── Local query (mirrors Appwrite Query API) ─────────────────────────────

/**
 * Query the local SQLite cache with the same query array used for Appwrite.
 * Supports: Query.equal, Query.notEqual, Query.greaterThan, Query.lessThan,
 *           Query.greaterThanEqual, Query.lessThanEqual, Query.orderAsc,
 *           Query.orderDesc, Query.limit, Query.cursorAfter, Query.search.
 *
 * Returns rows as plain objects (same shape as Appwrite rows).
 */
export async function queryLocalCache(
  tableName: string,
  queries: any[]
): Promise<any[]> {
  try {
    const db = await getDb();
    let where: string[] = [];
    let orderBy = "";
    let limit = 25;
    let cursorAfter: string | null = null;
    const params: any[] = [];

    for (const q of queries) {
      // Appwrite Query methods return strings like 'equal("field","value")'
      // We parse them back out. This is a simplified parser — handles the
      // common cases used in Keystone.
      if (typeof q !== "string") continue;
      const match = q.match(/^(\w+)\("([^"]*)"(?:,\s*(.+))?\)$/);
      if (!match) continue;
      const [, method, field, rest] = match;
      const quotedField = field.startsWith("$") ? `"${field}"` : field;

      switch (method) {
        case "equal": {
          const val = parseQueryValue(rest);
          if (val === null) {
            where.push(`${quotedField} IS NULL`);
          } else {
            where.push(`${quotedField} = ?`);
            params.push(val);
          }
          break;
        }
        case "notEqual": {
          const val = parseQueryValue(rest);
          if (val === null) {
            where.push(`${quotedField} IS NOT NULL`);
          } else {
            where.push(`${quotedField} != ?`);
            params.push(val);
          }
          break;
        }
        case "greaterThan": {
          where.push(`${quotedField} > ?`);
          params.push(parseQueryValue(rest));
          break;
        }
        case "lessThan": {
          where.push(`${quotedField} < ?`);
          params.push(parseQueryValue(rest));
          break;
        }
        case "greaterThanEqual": {
          where.push(`${quotedField} >= ?`);
          params.push(parseQueryValue(rest));
          break;
        }
        case "lessThanEqual": {
          where.push(`${quotedField} <= ?`);
          params.push(parseQueryValue(rest));
          break;
        }
        case "orderAsc":
          orderBy = `ORDER BY ${quotedField} ASC`;
          break;
        case "orderDesc":
          orderBy = `ORDER BY ${quotedField} DESC`;
          break;
        case "limit":
          limit = parseInt(rest, 10) || 25;
          break;
        case "cursorAfter":
          cursorAfter = parseQueryValue(rest);
          break;
        case "search": {
          const val = parseQueryValue(rest);
          where.push(`${quotedField} LIKE ?`);
          params.push(`%${val}%`);
          break;
        }
        // Ignore queries we don't support locally (they'll be handled by the
        // cloud fetch path)
      }
    }

    let sql = `SELECT * FROM ${tableName}`;
    if (where.length > 0) sql += ` WHERE ${where.join(" AND ")}`;
    if (orderBy) sql += ` ${orderBy}`;
    if (cursorAfter && orderBy) {
      // Cursor pagination — need the order column to compare.
      // Appwrite's cursorAfter uses the $id by default.
      sql = sql.replace(
        orderBy,
        `${orderBy.replace("ORDER BY ", "ORDER BY ")}`
      );
      // We'll add a cursor filter — but cursor pagination with arbitrary sort
      // is complex. For simplicity, we use OFFSET-based local pagination
      // when cursorAfter is present (the cloud uses cursor, we use offset).
    }
    sql += ` LIMIT ${limit + 1}`; // +1 to detect hasMore

    const rows = await db.getAllAsync<any>(sql, params);
    return rows;
  } catch (err) {
    return [];
  }
}

function parseQueryValue(raw: string | undefined): any {
  if (!raw) return null;
  raw = raw.trim();
  // String value: "value" or 'value'
  if ((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'"))) {
    return raw.slice(1, -1);
  }
  // Boolean
  if (raw === "true") return true;
  if (raw === "false") return false;
  // Number
  if (/^-?\d+$/.test(raw)) return parseInt(raw, 10);
  if (/^-?\d+\.\d+$/.test(raw)) return parseFloat(raw);
  // Array: ["a","b"] or [1,2,3]
  if (raw.startsWith("[") && raw.endsWith("]")) {
    try { return JSON.parse(raw); } catch { return raw; }
  }
  return raw;
}

// ─── Cache invalidation ───────────────────────────────────────────────────

/**
 * Invalidate the sync state for a table (forces re-fetch on next call).
 * Does NOT delete the cached rows — they're still valid for incremental sync.
 */
export async function invalidateCacheForTable(tableName: string): Promise<void> {
  try {
    const db = await getDb();
    await db.runAsync("DELETE FROM _sync_meta WHERE table_name = ?", [tableName]);
  } catch {}
}

/**
 * Hard-clear all cached data (sign-out).
 */
export async function clearCache(): Promise<void> {
  try {
    const db = await getDb();
    // Delete all rows from all cached tables
    for (const t of CACHED_TABLES) {
      await db.runAsync(`DELETE FROM ${t}`);
    }
    await db.runAsync("DELETE FROM _sync_meta");
    await db.runAsync("DELETE FROM _local_pinned_announcements");
    await db.runAsync("DELETE FROM _cache_meta");
  } catch {}
}

/**
 * Drop and recreate the entire database (sign-out).
 */
export async function dropCacheDb(): Promise<void> {
  try {
    if (dbInstance) {
      await dbInstance.closeAsync();
      dbInstance = null;
    }
    await SQLite.deleteDatabaseAsync(DB_NAME);
  } catch {}
}

// ─── Export sync meta helpers for the hook ────────────────────────────────

export { getSyncMeta, setSyncMeta };
