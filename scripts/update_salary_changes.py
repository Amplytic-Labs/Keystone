#!/usr/bin/env python3
"""Add raise_amount + raise_percent columns to salary_changes table.
Update the reason enum to add 'performance_bonus' and 'demotion'."""
import requests
import time

API_KEY = "standard_4aa656eabe4952d7634923e494085002f11edbd2ba12259302afa9e4bfe6638bd9a993c02bf043ad796954b3bc0e3349cad4bbb788ccf9b7038db8f8577dcaf1d53fe1a965203f24d0a7c30a06a32440e8baaeba203b546f6025f09014a3a6ab474d7e163fc302f047e712b55da95f9056647f68fba851a9006327fee41e0033"
PROJECT_ID = "698a0975000d2b5a47df"
DATABASE_ID = "69930d6100289effdb90"
ENDPOINT = "https://cloud.appwrite.io/v1"
HEADERS = {"X-Appwrite-Project": PROJECT_ID, "X-Appwrite-Key": API_KEY, "Content-Type": "application/json"}
TABLE_ID = "salary_changes"

def call(method, path, payload=None):
    time.sleep(1.5)
    try:
        if method == "GET":
            r = requests.get(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        elif method == "POST":
            r = requests.post(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "PATCH":
            r = requests.patch(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "DELETE":
            r = requests.delete(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        return r.json() if r.text else {}, r.status_code
    except Exception as e:
        return {"_err": str(e)[:200]}, -1

print(f"=== Updating {TABLE_ID} table ===\n")

# 1. Add raise_amount column (integer)
print("--- Add raise_amount (integer, required) ---")
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/raise_amount")
if status == 200:
    print("  raise_amount: already exists")
else:
    payload = {"databaseId": DATABASE_ID, "tableId": TABLE_ID, "key": "raise_amount", "required": True, "min": -1000000000, "max": 1000000000}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/integer", payload)
    print(f"  raise_amount: status={status} body={(body or {}).get('message','OK')[:100] if status not in (200,201,202) else 'created'}")

# 2. Add raise_percent column (float)
print("--- Add raise_percent (float, required) ---")
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/raise_percent")
if status == 200:
    print("  raise_percent: already exists")
else:
    payload = {"databaseId": DATABASE_ID, "tableId": TABLE_ID, "key": "raise_percent", "required": True, "min": -100.0, "max": 1000.0}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/float", payload)
    print(f"  raise_percent: status={status} body={(body or {}).get('message','OK')[:100] if status not in (200,201,202) else 'created'}")

# 3. Update reason enum to add 'performance_bonus' and 'demotion'
# Appwrite enums can't be updated via PATCH — must delete + recreate
print("--- Update reason enum (add 'performance_bonus', 'demotion') ---")
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/reason")
if status == 200:
    current_elements = body.get("elements", [])
    print(f"  current elements: {current_elements}")
    new_elements = ["annual_review", "promotion", "market_adjustment", "correction", "retention_bonus", "performance_bonus", "demotion", "other"]
    if set(current_elements) == set(new_elements):
        print("  reason enum: already correct")
    else:
        print(f"  need to update to: {new_elements}")
        # Delete existing enum column
        body, status = call("DELETE", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/reason")
        print(f"  deleted old reason: status={status}")
        time.sleep(2)
        # Recreate with new elements
        payload = {"databaseId": DATABASE_ID, "tableId": TABLE_ID, "key": "reason", "elements": new_elements, "required": True}
        body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/enum", payload)
        print(f"  recreated reason: status={status}")

# 4. Add new index: company_id + effective_date
print("\n--- Add idx_company_id_effective_date index ---")
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/indexes/idx_company_id_effective_date")
if status == 200:
    print("  index: already exists")
else:
    payload = {"databaseId": DATABASE_ID, "tableId": TABLE_ID, "key": "idx_company_id_effective_date", "type": "key", "columns": ["company_id", "effective_date"]}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/indexes", payload)
    print(f"  index: status={status}")

# 5. Final state
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}")
if status == 200:
    print(f"\nFINAL: bytesUsed={body.get('bytesUsed')} rowSecurity={body.get('rowSecurity')} perms={body.get('$permissions')}")

# 6. List all columns to verify
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns")
if status == 200:
    print(f"\nColumns in {TABLE_ID}:")
    for c in body.get("columns", []):
        print(f"  {c.get('key'):25s} {c.get('type'):15s} required={c.get('required')}")

print("\n=== Done ===")
