import * as SQLite from "expo-sqlite";

const DB_NAME = "keystone_cache.db";

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
    await dbInstance.execAsync(SCHEMA_SQL);
  }
  return dbInstance;
}

export const SCHEMA_SQL = `
  CREATE TABLE IF NOT EXISTS cached_rows (
    table_name TEXT NOT NULL,
    row_id TEXT NOT NULL,
    data TEXT NOT NULL,
    cached_at INTEGER NOT NULL,
    PRIMARY KEY (table_name, row_id)
  );
  CREATE INDEX IF NOT EXISTS idx_cached_rows_table ON cached_rows(table_name);

  CREATE TABLE IF NOT EXISTS cached_queries (
    cache_key TEXT PRIMARY KEY,
    table_name TEXT NOT NULL,
    query_json TEXT NOT NULL,
    row_ids TEXT NOT NULL,
    total_count INTEGER,
    cached_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cache_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS local_pinned_announcements (
    user_id TEXT NOT NULL,
    announcement_id TEXT NOT NULL,
    pinned_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, announcement_id)
  );
`;

export async function invalidateCacheForTable(tableName: string): Promise<void> {
  try {
    const db = await getDb();
    await db.runAsync("DELETE FROM cached_queries WHERE table_name = ?", [tableName]);
  } catch {}
}

export async function clearCache(): Promise<void> {
  try {
    const db = await getDb();
    await db.execAsync("DELETE FROM cached_rows; DELETE FROM cached_queries; DELETE FROM cache_meta; DELETE FROM local_pinned_announcements;");
  } catch {}
}

export async function dropCacheDb(): Promise<void> {
  try {
    if (dbInstance) {
      await dbInstance.closeAsync();
      dbInstance = null;
    }
    await SQLite.deleteDatabaseAsync(DB_NAME);
  } catch {}
}

export function hashQuery(table: string, queries: any[], cursor: string | undefined, limit: number): string {
  const input = JSON.stringify({ table, queries, cursor, limit });
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36) + "_" + table;
}
