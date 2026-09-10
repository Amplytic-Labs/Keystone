import * as SQLite from "expo-sqlite";
import { SCHEMA_SQL, CACHED_TABLES, REFERENCE_TABLES, HISTORY_TABLES } from "./schema";

const DB_NAME = "keystone_cache.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;
let dbInitPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  // If db is already initialized, return it immediately.
  if (dbInstance) return dbInstance;

  // If initialization is in progress (another caller started it), wait for it.
  // This prevents the race where two screens mount simultaneously and both
  // call openDatabaseAsync, creating two connections.
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = (async () => {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    // Enable WAL mode for better concurrent read performance
    await dbInstance.execAsync("PRAGMA journal_mode = WAL;");

    // ─── Migration: drop old-schema tables if they exist ───────────────
    try {
      await dbInstance.execAsync(`
        DROP TABLE IF EXISTS cached_rows;
        DROP TABLE IF EXISTS cached_queries;
        DROP TABLE IF EXISTS cache_meta;
      `);
    } catch {}

    await dbInstance.execAsync(SCHEMA_SQL);
    return dbInstance;
  })();

  try {
    return await dbInitPromise;
  } finally {
    dbInitPromise = null;
  }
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
 * Validate that a table name is in our known list of Appwrite tables.
 * Prevents SQL injection — table names can't be parameterized in SQLite,
 * so we must validate them before interpolating into SQL strings.
 */
function validateTableName(tableName: string): void {
  if (!CACHED_TABLES.includes(tableName)) {
    throw new Error(`Unknown table: ${tableName}`);
  }
}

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
  validateTableName(tableName); // SQL injection prevention
  try {
    const db = await getDb();
    const isHistory = HISTORY_TABLES.has(tableName);
    const nowMs = Date.now();
    // Upsert rows individually — if one row fails (e.g. schema mismatch),
    // the others still succeed. The transaction wraps each row separately
    // so a single bad row doesn't roll back the entire batch.
    for (const row of rows) {
      try {
        await db.withTransactionAsync(async () => {
          const rowId = row.$id || row["$id"];
          if (!rowId) return;
          const colNames = Object.keys(row).filter(k => !k.startsWith("$") || k === "$id" || k === "$createdAt" || k === "$updatedAt");
          const placeholders = colNames.map(() => "?").join(", ");
          const quotedCols = colNames.map(c => c.startsWith("$") ? `"${c}"` : c).join(", ");
          const values = colNames.map(c => {
            const v = row[c];
            if (v === null || v === undefined) return null;
            if (typeof v === "object") return JSON.stringify(v);
            return v;
          });
          const sql = isHistory
            ? `INSERT OR IGNORE INTO ${tableName} (${quotedCols}, _cached_at) VALUES (${placeholders}, ?)`
            : `INSERT OR REPLACE INTO ${tableName} (${quotedCols}, _cached_at) VALUES (${placeholders}, ?)`;
          await db.runAsync(sql, [...values, nowMs]);
        });
      } catch {
        // Skip this row — don't roll back the entire batch
      }
    }
  } catch (err) {
    // Non-fatal — the sync engine will retry on next call
  }
}

// ─── Local query (mirrors Appwrite Query API) ─────────────────────────────

/**
 * Query the local SQLite cache with the same query array used for Appwrite.
 *
 * Appwrite Query methods (Query.equal, Query.limit, etc.) return JSON STRINGS
 * with this shape:
 *   {"method":"equal","attribute":"company_id","values":["abc123"]}
 *   {"method":"limit","attribute":null,"values":[25]}
 *   {"method":"orderDesc","attribute":"created_at","values":null}
 *   {"method":"cursorAfter","attribute":null,"values":["abc123"]}
 *
 * We parse these JSON strings and build an equivalent SQLite query. Supports:
 *   equal, notEqual, greaterThan, lessThan, greaterThanEqual, lessThanEqual,
 *   isNull, isNotNull, orderAsc, orderDesc, limit, cursorAfter, search,
 *   between, startsWith, endsWith, contains.
 *
 * Returns rows as plain objects (same shape as Appwrite rows).
 */
export async function queryLocalCache(
  tableName: string,
  queries: any[]
): Promise<any[]> {
  try {
    validateTableName(tableName); // SQL injection prevention
    const db = await getDb();
    let where: string[] = [];
    let orderBy = "";
    let orderCol = "";
    let orderDir = "ASC";
    let limit = 25;
    let offset = 0;
    let cursorAfter: string | null = null;
    const params: any[] = [];

    for (const q of queries) {
      if (typeof q !== "string") continue;

      // Parse the JSON query string
      let parsed: { method: string; attribute?: string | string[]; values?: any[] };
      try {
        parsed = JSON.parse(q);
      } catch {
        continue; // Not a valid Appwrite query string — skip
      }

      const { method, attribute, values } = parsed;
      const field = typeof attribute === "string" ? attribute : "";
      const quotedField = field.startsWith("$") ? `"${field}"` : field;
      const val = values && values.length > 0 ? values[0] : null;

      switch (method) {
        case "equal": {
          if (val === null) {
            where.push(`${quotedField} IS NULL`);
          } else if (Array.isArray(val)) {
            // equal("status", ["pending", "approved"]) → IN (?,?,...)
            const placeholders = val.map(() => "?").join(",");
            where.push(`${quotedField} IN (${placeholders})`);
            params.push(...val);
          } else {
            where.push(`${quotedField} = ?`);
            params.push(val);
          }
          break;
        }
        case "notEqual": {
          if (val === null) {
            where.push(`${quotedField} IS NOT NULL`);
          } else {
            where.push(`${quotedField} != ?`);
            params.push(val);
          }
          break;
        }
        case "greaterThan":
          where.push(`${quotedField} > ?`);
          params.push(val);
          break;
        case "lessThan":
          where.push(`${quotedField} < ?`);
          params.push(val);
          break;
        case "greaterThanEqual":
          where.push(`${quotedField} >= ?`);
          params.push(val);
          break;
        case "lessThanEqual":
          where.push(`${quotedField} <= ?`);
          params.push(val);
          break;
        case "isNull":
          where.push(`${quotedField} IS NULL`);
          break;
        case "isNotNull":
          where.push(`${quotedField} IS NOT NULL`);
          break;
        case "between": {
          // values = [start, end]
          if (values && values.length === 2) {
            where.push(`${quotedField} BETWEEN ? AND ?`);
            params.push(values[0], values[1]);
          }
          break;
        }
        case "startsWith":
          where.push(`${quotedField} LIKE ?`);
          params.push(`${val}%`);
          break;
        case "endsWith":
          where.push(`${quotedField} LIKE ?`);
          params.push(`%${val}`);
          break;
        case "contains":
          where.push(`${quotedField} LIKE ?`);
          params.push(`%${val}%`);
          break;
        case "orderAsc":
          orderBy = `ORDER BY ${quotedField} ASC`;
          orderCol = quotedField;
          orderDir = "ASC";
          break;
        case "orderDesc":
          orderBy = `ORDER BY ${quotedField} DESC`;
          orderCol = quotedField;
          orderDir = "DESC";
          break;
        case "limit":
          limit = val || 25;
          break;
        case "offset":
          offset = val || 0;
          break;
        case "cursorAfter":
          cursorAfter = val;
          break;
        case "search":
          where.push(`${quotedField} LIKE ?`);
          params.push(`%${val}%`);
          break;
        // Ignore: select, containsAny, containsAll, regex, orderRandom,
        // cursorBefore — these are handled by the cloud fetch path.
      }
    }

    // Build the SQL query
    let sql = `SELECT * FROM ${tableName}`;
    if (where.length > 0) sql += ` WHERE ${where.join(" AND ")}`;

    // Cursor pagination: Appwrite's cursorAfter uses the $id. For LOCAL
    // pagination we use OFFSET (simpler + faster in SQLite). The offset
    // is passed explicitly via the "offset" method, OR computed from
    // cursorAfter by finding the cursor row's position.
    // NOTE: cursorAfter in local queries is rare — the hook manages
    // pagination via allRowsRef.current.length, not by passing cursorAfter
    // to queryLocalCache. So this path is mostly unused.
    if (cursorAfter) {
      if (!orderCol) {
        orderBy = `ORDER BY "$id" DESC`;
        orderCol = `"$id"`;
        orderDir = "DESC";
      }
      // Find the position of the cursor row in the current sort order.
      // If the cursor row doesn't exist locally, offset stays 0 (start fresh).
      try {
        const cursorRow = await db.getFirstAsync<any>(
          `SELECT ${orderCol} as cursor_val FROM ${tableName} WHERE "$id" = ?`,
          [cursorAfter]
        );
        if (cursorRow?.cursor_val !== null && cursorRow?.cursor_val !== undefined) {
          const countResult = await db.getFirstAsync<{ cnt: number }>(
            `SELECT COUNT(*) as cnt FROM ${tableName}${where.length > 0 ? " WHERE " + where.join(" AND ") + ` AND ${orderCol} ${orderDir === "DESC" ? ">" : "<"} ?` : ` WHERE ${orderCol} ${orderDir === "DESC" ? ">" : "<"} ?`}`,
            [...params, cursorRow.cursor_val]
          );
          if (countResult) {
            offset = countResult.cnt;
          }
        }
      } catch {
        // Cursor row not found — start from offset 0
      }
    }

    if (orderBy) sql += ` ${orderBy}`;
    sql += ` LIMIT ${limit + 1}`; // +1 to detect hasMore
    if (offset > 0) sql += ` OFFSET ${offset}`;

    const rawRows = await db.getAllAsync<any>(sql, params);
    // Normalize rows: strip internal _cached_at column.
    // NOTE: Do NOT naively JSON.parse strings starting with [ or { — that
    // corrupts legitimate text data (e.g. a note that starts with "[urgent]")
    // and breaks downstream JSON.parse calls on actual JSON columns.
    // Only parse known JSON-storing columns (breakdown_json, enabled_features,
    // enabled_levels, level_labels, questions_json, bookings, etc.).
    const JSON_COLUMNS = new Set([
      "breakdown_json",
      "enabled_features",
      "enabled_levels",
      "level_labels",
      "questions_json",
      "bookings",
      "working_days",
      "previous_value",
      "new_value",
      "payload",
      "custom_permissions",
    ]);
    return rawRows.map(row => {
      const normalized: any = {};
      for (const [key, value] of Object.entries(row)) {
        if (key === "_cached_at") continue;
        // Only parse known JSON columns
        if (JSON_COLUMNS.has(key) && typeof value === "string") {
          try {
            normalized[key] = JSON.parse(value);
            continue;
          } catch {
            // Not JSON — keep as string
          }
        }
        normalized[key] = value;
      }
      return normalized;
    });
  } catch (err) {
    return [];
  }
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
