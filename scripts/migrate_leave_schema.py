#!/usr/bin/env python3
"""
Migrate leave schema on Appwrite:
1. Create new `approved_leaves` table (Table 17)
2. Drop columns from `leave_requests`: status, approved_by, approved_at, rejection_reason
   (these are no longer needed — approved leaves live in approved_leaves now)
3. Delete the `leave_request_reasons` table (no longer needed — reason is on leave_requests / approved_leaves)
4. Update leave_requests permissions: add delete for self (cancel pending)
"""
import requests
import time

API_KEY = "standard_4aa656eabe4952d7634923e494085002f11edbd2ba12259302afa9e4bfe6638bd9a993c02bf043ad796954b3bc0e3349cad4bbb788ccf9b7038db8f8577dcaf1d53fe1a965203f24d0a7c30a06a32440e8baaeba203b546f6025f09014a3a6ab474d7e163fc302f047e712b55da95f9056647f68fba851a9006327fee41e0033"
PROJECT_ID = "698a0975000d2b5a47df"
DATABASE_ID = "69930d6100289effdb90"
ENDPOINT = "https://cloud.appwrite.io/v1"
HEADERS = {"X-Appwrite-Project": PROJECT_ID, "X-Appwrite-Key": API_KEY, "Content-Type": "application/json"}

def call(method, path, payload=None):
    time.sleep(1.5)
    try:
        if method == "GET":
            r = requests.get(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        elif method == "POST":
            r = requests.post(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "PUT":
            r = requests.put(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "DELETE":
            r = requests.delete(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        return r.json() if r.text else {}, r.status_code
    except Exception as e:
        return {"_err": str(e)[:200]}, -1

# ============================================================================
# Step 1: Create approved_leaves table
# ============================================================================
print("=" * 70)
print("STEP 1: Create approved_leaves table")
print("=" * 70)

# Check if exists
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/approved_leaves")
if status == 200:
    print(f"  approved_leaves: already exists, updating permissions")
else:
    payload = {
        "databaseId": DATABASE_ID,
        "tableId": "approved_leaves",
        "name": "Approved Leaves",
        "permissions": [
            'create("label:keystoneManager")',
            'create("label:keystoneHr")',
            'create("label:keystoneAdministrator")',
            'create("label:keystoneOwner")',
        ],
        "rowSecurity": True,
        "enabled": True,
    }
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables", payload)
    if status in (200, 201):
        print(f"  approved_leaves: created ✓")
    elif status == 409:
        print(f"  approved_leaves: already exists")
    else:
        print(f"  approved_leaves: FAILED status={status} body={body}")

# Update permissions (in case table existed with old perms)
payload["name"] = "Approved Leaves"
body, status = call("PUT", f"/tablesdb/{DATABASE_ID}/tables/approved_leaves", payload)
print(f"  permissions updated: status={status}")

# Create columns
columns = [
    {"key": "company_id", "type": "varchar", "size": 36, "required": True},
    {"key": "user_id", "type": "varchar", "size": 36, "required": True},
    {"key": "leave_type_id", "type": "relationship", "related": "leave_types", "required": True},
    {"key": "start_date", "type": "datetime", "required": True},
    {"key": "end_date", "type": "datetime", "required": True},
    {"key": "is_half_day", "type": "boolean", "required": True},
    {"key": "total_days", "type": "float", "required": True},
    {"key": "reason", "type": "text", "required": False},
    {"key": "approved_by", "type": "varchar", "size": 36, "required": True},
    {"key": "approved_at", "type": "datetime", "required": True},
    {"key": "created_at", "type": "datetime", "required": True},
]

for col in columns:
    key = col["key"]
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/{key}")
    if status == 200:
        print(f"  col {key:20s}: exists")
        continue
    
    base = {"databaseId": DATABASE_ID, "tableId": "approved_leaves", "key": key, "required": bool(col["required"])}
    t = col["type"]
    
    if t == "varchar":
        payload = {**base, "size": col["size"]}
        ep = f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/varchar"
    elif t == "text":
        payload = {**base}
        ep = f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/text"
    elif t == "datetime":
        payload = {**base}
        ep = f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/datetime"
    elif t == "float":
        payload = {**base, "min": 0.0, "max": 365.0}
        ep = f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/float"
    elif t == "boolean":
        payload = {**base, "xdefault": False}
        ep = f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/boolean"
    elif t == "relationship":
        payload = {**base, "relatedTableId": col["related"], "type": "manyToOne", "twoWay": False, "onDelete": "setNull"}
        ep = f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/columns/relationship"
    
    body, status = call("POST", ep, payload)
    if status in (200, 201, 202):
        print(f"  col {key:20s}: created ✓ ({t})")
    elif status == 409:
        print(f"  col {key:20s}: exists")
    else:
        print(f"  col {key:20s}: FAILED status={status} body={(body or {}).get('message', '')[:100]}")

# Create indexes
indexes = [
    {"key": "idx_user_id_start_date", "type": "key", "columns": ["user_id", "start_date"]},
    {"key": "idx_company_id_dates", "type": "key", "columns": ["company_id", "start_date", "end_date"]},
    {"key": "idx_approved_by_approved_at", "type": "key", "columns": ["approved_by", "approved_at"]},
]

for idx in indexes:
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/indexes/{idx['key']}")
    if status == 200:
        print(f"  idx {idx['key']:35s}: exists")
        continue
    payload = {"databaseId": DATABASE_ID, "tableId": "approved_leaves", "key": idx["key"], "type": idx["type"], "columns": idx["columns"]}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/approved_leaves/indexes", payload)
    if status in (200, 201, 202):
        print(f"  idx {idx['key']:35s}: created ✓")
    elif status == 409:
        print(f"  idx {idx['key']:35s}: exists")
    else:
        print(f"  idx {idx['key']:35s}: FAILED status={status}")

# ============================================================================
# Step 2: Drop unused columns from leave_requests
# ============================================================================
print("\n" + "=" * 70)
print("STEP 2: Drop unused columns from leave_requests")
print("=" * 70)

# These columns are no longer needed (status field is gone — approved leaves are in approved_leaves)
cols_to_drop = ["status", "approved_by", "approved_at", "rejection_reason"]

for col in cols_to_drop:
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/columns/{col}")
    if status != 200:
        print(f"  col {col:20s}: doesn't exist (already dropped)")
        continue
    body, status = call("DELETE", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/columns/{col}")
    if status in (200, 204):
        print(f"  col {col:20s}: dropped ✓")
    else:
        print(f"  col {col:20s}: FAILED status={status} body={body}")

# ============================================================================
# Step 3: Add 'reason' column to leave_requests (if not exists)
# ============================================================================
print("\n" + "=" * 70)
print("STEP 3: Add reason column to leave_requests")
print("=" * 70)

body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/columns/reason")
if status == 200:
    print(f"  col reason: already exists")
else:
    payload = {"databaseId": DATABASE_ID, "tableId": "leave_requests", "key": "reason", "required": False}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/columns/text", payload)
    if status in (200, 201, 202):
        print(f"  col reason: created ✓")
    else:
        print(f"  col reason: FAILED status={status}")

# ============================================================================
# Step 4: Update leave_requests table permissions (no update permission)
# ============================================================================
print("\n" + "=" * 70)
print("STEP 4: Update leave_requests permissions")
print("=" * 70)

payload = {
    "databaseId": DATABASE_ID,
    "tableId": "leave_requests",
    "name": "Leave Requests",
    "permissions": [
        'create("label:keystoneEmployee")',
        'create("label:keystoneHr")',
        # No read/update/delete at table level — per-row RLS only
    ],
    "rowSecurity": True,
    "enabled": True,
}
body, status = call("PUT", f"/tablesdb/{DATABASE_ID}/tables/leave_requests", payload)
print(f"  permissions updated: status={status}")

# ============================================================================
# Step 5: Update leave_requests indexes (drop status-based indexes, add new ones)
# ============================================================================
print("\n" + "=" * 70)
print("STEP 5: Update leave_requests indexes")
print("=" * 70)

# Drop old status-based indexes
old_indexes_to_drop = ["idx_user_id_status", "idx_company_id_status_start_date"]
for idx_key in old_indexes_to_drop:
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/indexes/{idx_key}")
    if status != 200:
        print(f"  idx {idx_key:40s}: doesn't exist")
        continue
    body, status = call("DELETE", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/indexes/{idx_key}")
    if status in (200, 204):
        print(f"  idx {idx_key:40s}: dropped ✓")
    else:
        print(f"  idx {idx_key:40s}: FAILED status={status}")

# Add new indexes (without status)
new_indexes = [
    {"key": "idx_user_id_created_at", "type": "key", "columns": ["user_id", "created_at"]},
    {"key": "idx_company_id_created_at", "type": "key", "columns": ["company_id", "created_at"]},
]

for idx in new_indexes:
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/indexes/{idx['key']}")
    if status == 200:
        print(f"  idx {idx['key']:40s}: exists")
        continue
    payload = {"databaseId": DATABASE_ID, "tableId": "leave_requests", "key": idx["key"], "type": idx["type"], "columns": idx["columns"]}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/leave_requests/indexes", payload)
    if status in (200, 201, 202):
        print(f"  idx {idx['key']:40s}: created ✓")
    else:
        print(f"  idx {idx['key']:40s}: FAILED status={status}")

# ============================================================================
# Step 6: Delete leave_request_reasons table (no longer needed)
# ============================================================================
print("\n" + "=" * 70)
print("STEP 6: Delete leave_request_reasons table (replaced by reason column)")
print("=" * 70)

body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/leave_request_reasons")
if status != 200:
    print(f"  leave_request_reasons: doesn't exist (already deleted)")
else:
    body, status = call("DELETE", f"/tablesdb/{DATABASE_ID}/tables/leave_request_reasons")
    if status in (200, 204):
        print(f"  leave_request_reasons: deleted ✓")
    else:
        print(f"  leave_request_reasons: FAILED status={status} body={body}")

# ============================================================================
# Final verification
# ============================================================================
print("\n" + "=" * 70)
print("FINAL VERIFICATION")
print("=" * 70)

for table_id in ["leave_requests", "approved_leaves"]:
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}")
    if status == 200:
        print(f"\n{table_id}:")
        print(f"  rowSecurity={body.get('rowSecurity')}")
        print(f"  permissions={body.get('$permissions')}")
        print(f"  bytesUsed={body.get('bytesUsed')}")
        
        # List columns
        cols_body, _ = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns")
        if cols_body and "columns" in cols_body:
            print(f"  columns:")
            for c in cols_body["columns"]:
                print(f"    {c.get('key'):25s} {c.get('type'):15s} required={c.get('required')}")

print("\n=== Migration complete ===")
