#!/usr/bin/env python3
"""
Per-table provisioning — one table at a time.
For each table:
  1. Create the table (if not exists) with rowSecurity:true + table-level perms
  2. Create each non-relationship column (skip if exists, 409 = already exists)
  3. Create each relationship column (after all tables exist)
  4. Create each index

Rate limit: 1.5 seconds between every API call.
HTTP timeout: 10 seconds per call.
Idempotent: re-runnable, skips existing resources.

Usage:
  python3 provision_per_table.py                    # all 56 tables + buckets
  python3 provision_per_table.py companies          # single table
  python3 provision_per_table.py companies users    # multiple tables
"""
import requests
import json
import time
import sys
from pathlib import Path

API_KEY = "standard_4aa656eabe4952d7634923e494085002f11edbd2ba12259302afa9e4bfe6638bd9a993c02bf043ad796954b3bc0e3349cad4bbb788ccf9b7038db8f8577dcaf1d53fe1a965203f24d0a7c30a06a32440e8baaeba203b546f6025f09014a3a6ab474d7e163fc302f047e712b55da95f9056647f68fba851a9006327fee41e0033"
PROJECT_ID = "698a0975000d2b5a47df"
DATABASE_ID = "69930d6100289effdb90"
ENDPOINT = "https://cloud.appwrite.io/v1"
SCHEMA_JSON = Path("/home/z/my-project/scripts/schema.json")
LOG_FILE = Path("/home/z/my-project/scripts/provision_per_table.log")
RATE_LIMIT_S = 1.5
HTTP_TIMEOUT_S = 10

HEADERS = {
    "X-Appwrite-Project": PROJECT_ID,
    "X-Appwrite-Key": API_KEY,
    "Content-Type": "application/json",
}

last_call = 0

def rate_limit():
    global last_call
    elapsed = time.time() - last_call
    if elapsed < RATE_LIMIT_S:
        time.sleep(RATE_LIMIT_S - elapsed)
    last_call = time.time()

def call(method, path, payload=None):
    rate_limit()
    url = f"{ENDPOINT}{path}"
    try:
        if method == "GET":
            r = requests.get(url, headers=HEADERS, timeout=HTTP_TIMEOUT_S)
        elif method == "POST":
            r = requests.post(url, headers=HEADERS, json=payload or {}, timeout=HTTP_TIMEOUT_S)
        elif method == "DELETE":
            r = requests.delete(url, headers=HEADERS, timeout=HTTP_TIMEOUT_S)
        elif method == "PUT":
            r = requests.put(url, headers=HEADERS, json=payload or {}, timeout=HTTP_TIMEOUT_S)
        else:
            return None, -1, "bad method"
        return r.json() if r.text else {}, r.status_code, None
    except requests.exceptions.Timeout:
        return None, -1, "timeout"
    except Exception as e:
        return None, -1, str(e)[:200]

def log(msg):
    print(msg, flush=True)
    with open(LOG_FILE, "a") as f:
        f.write(msg + "\n")

# ---------------------------------------------------------------------------
# Permission categories
# ---------------------------------------------------------------------------
CF_ONLY_TABLES = {
    "audit_logs", "payslips", "payroll_runs", "salary_changes",
    "employment_history", "candidate_stage_history", "document_activity",
    "offboarding_cases", "offboarding_assets", "company_roles",
}
SENSITIVE_CONFIG_TABLES = {
    "payscale_config", "pay_grades", "salary_structures", "pay_components",
    "onboarding_templates", "onboarding_template_tasks", "onboarding_template_documents",
}
PUBLIC_CATALOG_TABLES = {"feature_flags"}

def permissions_for(table_id):
    if table_id in PUBLIC_CATALOG_TABLES:
        return ['read("any")']
    if table_id in CF_ONLY_TABLES or table_id in SENSITIVE_CONFIG_TABLES:
        return []  # API key only
    return ['create("users")']  # client-writable

# ---------------------------------------------------------------------------
# Operations
# ---------------------------------------------------------------------------
def ensure_table(table_id):
    """Create table if not exists. Returns (status, bytesUsed)."""
    body, status, err = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}")
    if status == 200 and body:
        return "exists", body.get("bytesUsed", 0)
    if status != 404 and err:
        return f"error:get:{err}", 0
    
    payload = {
        "databaseId": DATABASE_ID,
        "tableId": table_id,
        "name": table_id.replace("_", " ").title(),
        "permissions": permissions_for(table_id),
        "rowSecurity": True,
        "enabled": True,
    }
    body, status, err = call("POST", f"/tablesdb/{DATABASE_ID}/tables", payload)
    if status in (200, 201):
        return "created", 0
    if status == 409:
        return "exists", 0
    return f"error:create:{status}:{(body or {}).get('message', err)}", 0

def ensure_column(table_id, col):
    """Create a column if not exists."""
    key = col["key"]
    col_type = col["type"]
    
    body, status, err = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/{key}")
    if status == 200:
        return "exists"
    
    base = {
        "databaseId": DATABASE_ID,
        "tableId": table_id,
        "key": key,
        "required": bool(col["required"]),
    }
    
    if col_type == "varchar":
        payload = {**base, "size": col.get("size") or 255}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/varchar"
    elif col_type in ("text", "mediumtext", "longtext"):
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/{col_type}"
    elif col_type == "integer":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/integer"
    elif col_type == "bigint":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/bigint"
    elif col_type == "float":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/float"
    elif col_type == "boolean":
        payload = {**base, "xdefault": False}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/boolean"
    elif col_type == "datetime":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/datetime"
    elif col_type == "email":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/email"
    elif col_type == "url":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/url"
    elif col_type == "ip":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/ip"
    elif col_type == "enum":
        elements = col.get("elements") or ["unknown"]
        payload = {**base, "elements": elements}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/enum"
    elif col_type == "point":
        payload = {**base}
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/point"
    elif col_type == "relationship":
        related = col.get("related_table")
        if not related:
            return "error:no_related_table"
        payload = {
            **base,
            "relatedTableId": related,
            "type": "manyToOne",
            "twoWay": False,
            "onDelete": "setNull",
        }
        endpoint = f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/relationship"
    else:
        return f"error:unsupported_type:{col_type}"
    
    body, status, err = call("POST", endpoint, payload)
    if status in (200, 201, 202):
        return "created"
    if status == 409:
        return "exists"
    return f"error:{status}:{(body or {}).get('message', err or '')[:150]}"

def ensure_index(table_id, index):
    key = index["key"]
    idx_type = index["type"]
    columns = index["columns"]
    
    body, status, err = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/indexes/{key}")
    if status == 200:
        return "exists"
    
    payload = {
        "databaseId": DATABASE_ID,
        "tableId": table_id,
        "key": key,
        "type": idx_type,
        "columns": columns,
    }
    body, status, err = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/indexes", payload)
    if status in (200, 201, 202):
        return "created"
    if status == 409:
        return "exists"
    return f"error:{status}:{(body or {}).get('message', err or '')[:150]}"

# ---------------------------------------------------------------------------
# Per-table main
# ---------------------------------------------------------------------------
def provision_table(table_def):
    table_id = table_def["table_id"]
    log(f"\n{'='*70}")
    log(f"TABLE: {table_id}")
    log(f"{'='*70}")
    
    # 1. Ensure table
    status, bytes_used = ensure_table(table_id)
    log(f"  table: {status} (bytesUsed={bytes_used})")
    if status.startswith("error"):
        return False
    
    # 2. Non-relationship columns
    non_rel = [c for c in table_def["columns"] if c["type"] != "relationship"]
    for col in non_rel:
        result = ensure_column(table_id, col)
        type_label = col["type"] + (f"({col.get('size')})" if col.get("size") else "")
        log(f"  col: {col['key']:30s} {type_label:20s} {result}")
    
    # 3. Relationship columns
    rel_cols = [c for c in table_def["columns"] if c["type"] == "relationship"]
    for col in rel_cols:
        result = ensure_column(table_id, col)
        log(f"  rel: {col['key']:30s} → {col.get('related_table','?'):25s} {result}")
    
    # 4. Indexes
    for idx in table_def["indexes"]:
        result = ensure_index(table_id, idx)
        log(f"  idx: {idx['key']:30s} {idx['type']:8s} {result}")
    
    # 5. Final byte count
    body, status, err = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}")
    if status == 200 and body:
        log(f"  FINAL: bytesUsed={body.get('bytesUsed', '?')} / bytesMax={body.get('bytesMax', '?')}")
    
    return True

# ---------------------------------------------------------------------------
# Cleanup: delete test columns from earlier debug
# ---------------------------------------------------------------------------
def cleanup_test_columns():
    log("\n--- Cleanup: deleting test columns from companies ---")
    for col in ["test_varchar", "test_datetime", "test_enum"]:
        body, status, err = call("DELETE", f"/tablesdb/{DATABASE_ID}/tables/companies/columns/{col}")
        log(f"  delete companies.{col}: status={status}")

# ---------------------------------------------------------------------------
# Bucket provisioning
# ---------------------------------------------------------------------------
BUCKETS = [
    {"bucket_id": "company-logos", "name": "Company Logos", "file_security": False,
     "permissions": ['read("any")', 'create("users")', 'update("users")', 'delete("users")'],
     "max_file_size": 5242880, "allowed_extensions": ["jpg", "jpeg", "png", "svg", "webp"]},
    {"bucket_id": "employee-documents", "name": "Employee Documents", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 52428800, "allowed_extensions": ["pdf", "jpg", "jpeg", "png", "doc", "docx"]},
    {"bucket_id": "candidate-resumes", "name": "Candidate Resumes", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 26214400, "allowed_extensions": ["pdf", "doc", "docx"]},
    {"bucket_id": "expense-receipts", "name": "Expense Receipts", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 26214400, "allowed_extensions": ["jpg", "jpeg", "png", "pdf"]},
    {"bucket_id": "payslips", "name": "Payslips", "file_security": True,
     "permissions": [],
     "max_file_size": 10485760, "allowed_extensions": ["pdf"]},
    {"bucket_id": "avatars", "name": "User Avatars", "file_security": True,
     "permissions": ['create("users")'],
     "max_file_size": 5242880, "allowed_extensions": ["jpg", "jpeg", "png", "webp"]},
]

def ensure_bucket(b):
    bucket_id = b["bucket_id"]
    body, status, err = call("GET", f"/storage/buckets/{bucket_id}")
    if status == 200:
        return "exists"
    
    payload = {
        "bucketId": bucket_id,
        "name": b["name"],
        "permissions": b["permissions"],
        "fileSecurity": b["file_security"],
        "enabled": True,
        "maximumFileSize": b["max_file_size"],
        "allowedFileExtensions": b["allowed_extensions"],
        "compression": "none",
        "encryption": False,
        "antivirus": False,
    }
    body, status, err = call("POST", "/storage/buckets", payload)
    if status in (200, 201):
        return "created"
    if status == 409:
        return "exists"
    return f"error:{status}:{(body or {}).get('message', err or '')[:150]}"

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    LOG_FILE.write_text("")
    log(f"Per-table provisioning — {time.strftime('%Y-%m-%d %H:%M:%S')}")
    log(f"Rate limit: {RATE_LIMIT_S}s between calls, HTTP timeout: {HTTP_TIMEOUT_S}s")
    
    # Cleanup test columns first
    cleanup_test_columns()
    
    # Load schema
    tables = json.loads(SCHEMA_JSON.read_text())
    log(f"\nLoaded {len(tables)} tables")
    
    # Filter by command-line args if provided
    if len(sys.argv) > 1:
        requested = set(sys.argv[1:])
        tables = [t for t in tables if t["table_id"] in requested]
        log(f"Filtered to {len(tables)} tables: {[t['table_id'] for t in tables]}")
    
    # Provision each table
    success = 0
    failed = 0
    for t in tables:
        ok = provision_table(t)
        if ok:
            success += 1
        else:
            failed += 1
    
    # Buckets (if no table filter)
    if len(sys.argv) == 1:
        log(f"\n{'='*70}")
        log("STORAGE BUCKETS")
        log(f"{'='*70}")
        for b in BUCKETS:
            result = ensure_bucket(b)
            log(f"  bucket: {b['bucket_id']:25s} fileSecurity={str(b['file_security']):5s} {result}")
    
    log(f"\n{'='*70}")
    log(f"DONE: {success} tables processed, {failed} failed")
    log(f"Finished: {time.strftime('%Y-%m-%d %H:%M:%S')}")

if __name__ == "__main__":
    main()
