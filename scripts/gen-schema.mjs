/**
 * Generates identical SQLite CREATE TABLE statements from the live Appwrite
 * schema (extracted via introspection to /home/z/my-project/scripts/appwrite-schema.json).
 *
 * Mapping Appwrite type → SQLite type:
 *   varchar(N), string, text, mediumtext, longtext, email, url, ip, enum, datetime → TEXT
 *   integer, bigint → INTEGER
 *   double, float → REAL
 *   boolean → INTEGER (0/1)
 *   relationship → TEXT (stores the related row's $id)
 *
 * Every table gets these system columns:
 *   $id          TEXT PRIMARY KEY     (Appwrite row ID, UUID)
 *   $createdAt   TEXT                 (ISO 8601 — Appwrite system column)
 *   $updatedAt   TEXT                 (ISO 8601 — Appwrite system column, used for incremental sync)
 *   _cached_at   INTEGER              (epoch ms — when we cached this row)
 *
 * Plus indexes on company_id (every company-scoped table) + $updatedAt (for
 * incremental sync queries).
 */
import { readFileSync, writeFileSync } from "fs";

const schema = JSON.parse(readFileSync("/home/z/my-project/scripts/appwrite-schema.json", "utf8"));

function appwriteTypeToSqlite(col) {
  // Array columns (rare in Keystone) → store as JSON string in TEXT
  if (col.array) return "TEXT";
  switch (col.type) {
    case "integer":
    case "bigint":
    case "boolean":
      return "INTEGER";
    case "double":
    case "float":
      return "REAL";
    case "varchar":
    case "string":
    case "text":
    case "mediumtext":
    case "longtext":
    case "datetime":
    case "email":
    case "url":
    case "ip":
    case "enum":
    case "relationship":
    case "point":
    case "line":
    case "polygon":
      return "TEXT";
    default:
      return "TEXT";
  }
}

function quoteCol(name) {
  // $id, $createdAt, $updatedAt need double-quoting in SQLite
  if (name.startsWith("$")) return `"${name}"`;
  return name;
}

let output = `/**
 * AUTO-GENERATED — do not edit by hand.
 * Source: /home/z/my-project/scripts/appwrite-schema.json
 *        (introspected from live Appwrite cloud database ${"69930d6100289effdb90"})
 *
 * These SQLite tables mirror the Appwrite cloud schema 1:1 so the local cache
 * can be queried with the same filters/sorts as the cloud — no JSON parsing
 * needed at query time.
 *
 * Every table includes system columns:
 *   $id          TEXT PRIMARY KEY     (Appwrite row ID)
 *   $createdAt   TEXT                 (ISO 8601 — Appwrite system column)
 *   $updatedAt   TEXT                 (ISO 8601 — used for incremental sync)
 *   _cached_at   INTEGER              (epoch ms — when we cached this row)
 *
 * Regenerate with: node /home/z/my-project/Keystone/scripts-gen-schema.mjs
 */
export const SCHEMA_SQL = \`\n`;

const tableNames = [];

for (const table of schema) {
  const tableId = table.id; // e.g. "companies"
  tableNames.push(tableId);

  output += `  -- ═══════════════════════════════════════════════════════════════════\n`;
  output += `  -- Table: ${table.name} (id=${tableId}) — ${table.columns.length} columns\n`;
  output += `  -- ═══════════════════════════════════════════════════════════════════\n`;
  output += `  CREATE TABLE IF NOT EXISTS ${tableId} (\n`;
  output += `    "$id" TEXT PRIMARY KEY NOT NULL,\n`;
  output += `    "$createdAt" TEXT,\n`;
  output += `    "$updatedAt" TEXT,\n`;
  output += `    _cached_at INTEGER NOT NULL DEFAULT 0`;

  for (const col of table.columns) {
    const sqliteType = appwriteTypeToSqlite(col);
    const notNull = col.required ? " NOT NULL" : "";
    const defaultVal = col.default !== null && col.default !== undefined
      ? ` DEFAULT ${typeof col.default === "string" ? `'${col.default.replace(/'/g, "''")}'` : col.default}`
      : "";
    output += `,\n    ${quoteCol(col.key)} ${sqliteType}${notNull}${defaultVal}`;
  }
  output += `\n  );\n`;

  // Index on company_id if the table has it (most do)
  const hasCompanyId = table.columns.some(c => c.key === "company_id");
  if (hasCompanyId) {
    output += `  CREATE INDEX IF NOT EXISTS idx_${tableId}_company ON ${tableId}(company_id);\n`;
  }
  // Index on $updatedAt for incremental sync (all tables)
  output += `  CREATE INDEX IF NOT EXISTS idx_${tableId}_updated ON ${tableId}("$updatedAt");\n`;
  // Index on user_id if present (most employee-scoped tables)
  const hasUserId = table.columns.some(c => c.key === "user_id");
  if (hasUserId) {
    output += `  CREATE INDEX IF NOT EXISTS idx_${tableId}_user ON ${tableId}(user_id);\n`;
  }
  output += `\n`;
}

// Add metadata tables (not from Appwrite — used by the sync engine)
output += `  -- ═══════════════════════════════════════════════════════════════════\n`;
output += `  -- Sync metadata (not from Appwrite — tracks incremental sync state)\n`;
output += `  -- ═══════════════════════════════════════════════════════════════════\n`;
output += `  CREATE TABLE IF NOT EXISTS _sync_meta (\n`;
output += `    table_name TEXT NOT NULL,\n`;
output += `    query_hash TEXT NOT NULL,\n`;
output += `    last_sync_at INTEGER NOT NULL,\n`;
output += `    last_cursor TEXT,\n`;
output += `    reached_end INTEGER NOT NULL DEFAULT 0,\n`;
output += `    newest_updated_at INTEGER,\n`;
output += `    PRIMARY KEY (table_name, query_hash)\n`;
output += `  );\n\n`;
output += `  CREATE TABLE IF NOT EXISTS _local_pinned_announcements (\n`;
output += `    user_id TEXT NOT NULL,\n`;
output += `    announcement_id TEXT NOT NULL,\n`;
output += `    pinned_at INTEGER NOT NULL,\n`;
output += `    PRIMARY KEY (user_id, announcement_id)\n`;
output += `  );\n\n`;
output += `  CREATE TABLE IF NOT EXISTS _cache_meta (\n`;
output += `    key TEXT PRIMARY KEY,\n`;
output += `    value TEXT NOT NULL\n`;
output += `  );\n`;

output += `\`;\n\n`;

// Export the table list + a helper to check if a table is company-scoped
output += `/**\n * All 61 Appwrite tables that have identical local SQLite mirrors.\n */\n`;
output += `export const CACHED_TABLES: string[] = ${JSON.stringify(tableNames)};\n\n`;
output += `/**\n * Tables that are "reference data" — rarely change, safe to cache for 24h+.\n * These get longer TTLs in the sync engine.\n */\n`;
output += `export const REFERENCE_TABLES = new Set([\n`;
output += `  "companies", "departments", "locations", "holidays", "leave_types",\n`;
output += `  "pay_grades", "salary_structures", "pay_components", "payscale_config",\n`;
output += `  "company_preferences", "company_approval_policies", "feature_flags",\n`;
output += `  "onboarding_templates", "onboarding_template_tasks", "onboarding_template_documents",\n`;
output += `  "positions",\n`;
output += `]);\n\n`;
output += `/**\n * Tables that are "history" — append-only, never edited after creation.\n * Once cached, these rows never change. The sync engine only needs to fetch\n * NEW rows (created after our newest cached $createdAt), never updates.\n */\n`;
output += `export const HISTORY_TABLES = new Set([\n`;
output += `  "payslips", "payroll_runs", "attendance_records", "mood_checkins",\n`;
output += `  "recognitions", "audit_logs", "employment_history", "candidate_stage_history",\n`;
output += `  "document_activity", "salary_changes", "leave_requests", "approved_leaves",\n`;
output += `  "expense_claims", "travel_trips", "tickets", "survey_responses",\n`;
output += `  "termination_records", "offboarding_cases", "offboarding_assets",\n`;
output += `]);\n`;

writeFileSync("/home/z/my-project/Keystone/lib/local-cache/schema.ts", output);
console.log(`Generated schema.ts — ${tableNames.length} tables`);
console.log(`File: /home/z/my-project/Keystone/lib/local-cache/schema.ts`);
