#!/usr/bin/env python3
"""Provision the device_tokens table (Table 60)."""
import requests
import time

API_KEY = "standard_4aa656eabe4952d7634923e494085002f11edbd2ba12259302afa9e4bfe6638bd9a993c02bf043ad796954b3bc0e3349cad4bbb788ccf9b7038db8f8577dcaf1d53fe1a965203f24d0a7c30a06a32440e8baaeba203b546f6025f09014a3a6ab474d7e163fc302f047e712b55da95f9056647f68fba851a9006327fee41e0033"
PROJECT_ID = "698a0975000d2b5a47df"
DATABASE_ID = "69930d6100289effdb90"
ENDPOINT = "https://cloud.appwrite.io/v1"
HEADERS = {"X-Appwrite-Project": PROJECT_ID, "X-Appwrite-Key": API_KEY, "Content-Type": "application/json"}
TABLE_ID = "device_tokens"

def call(method, path, payload=None):
    time.sleep(1.5)
    try:
        if method == "GET":
            r = requests.get(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        elif method == "POST":
            r = requests.post(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "PUT":
            r = requests.put(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        return r.json() if r.text else {}, r.status_code
    except Exception as e:
        return {"_err": str(e)[:200]}, -1

print(f"=== Provisioning {TABLE_ID} table ===\n")

# 1. Create table
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}")
if status == 200:
    print(f"  table: already exists, updating permissions")
else:
    payload = {
        "databaseId": DATABASE_ID,
        "tableId": TABLE_ID,
        "name": "Device Tokens",
        "permissions": ['create("label:keystoneEmployee")'],
        "rowSecurity": True,
        "enabled": True,
    }
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables", payload)
    if status in (200, 201):
        print(f"  table: created ✓")
    elif status == 409:
        print(f"  table: already exists")
    else:
        print(f"  table: FAILED status={status} body={body}")
        exit(1)

# Update permissions (in case table already existed with old perms)
payload = {
    "databaseId": DATABASE_ID,
    "tableId": TABLE_ID,
    "name": "Device Tokens",
    "permissions": ['create("label:keystoneEmployee")'],
    "rowSecurity": True,
    "enabled": True,
}
body, status = call("PUT", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}", payload)
print(f"  permissions updated: {status}")

# 2. Create columns
columns = [
    {"key": "user_id", "type": "varchar", "size": 36, "required": True},
    {"key": "company_id", "type": "varchar", "size": 36, "required": True},
    {"key": "expo_token", "type": "text", "required": True},
    {"key": "platform", "type": "enum", "elements": ["ios", "android", "web"], "required": True},
    {"key": "app_version", "type": "varchar", "size": 50, "required": False},
    {"key": "is_active", "type": "boolean", "required": True},
    {"key": "last_used_at", "type": "datetime", "required": False},
    {"key": "created_at", "type": "datetime", "required": True},
    {"key": "updated_at", "type": "datetime", "required": True},
]

for col in columns:
    key = col["key"]
    # Check if exists
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/{key}")
    if status == 200:
        print(f"  col {key:20s}: exists")
        continue
    
    base = {"databaseId": DATABASE_ID, "tableId": TABLE_ID, "key": key, "required": bool(col["required"])}
    t = col["type"]
    
    if t == "varchar":
        payload = {**base, "size": col["size"]}
        ep = f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/varchar"
    elif t == "text":
        payload = {**base}
        ep = f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/text"
    elif t == "enum":
        payload = {**base, "elements": col["elements"]}
        ep = f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/enum"
    elif t == "boolean":
        payload = {**base, "xdefault": True if key == "is_active" else False}
        ep = f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/boolean"
    elif t == "datetime":
        payload = {**base}
        ep = f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/columns/datetime"
    
    body, status = call("POST", ep, payload)
    if status in (200, 201, 202):
        print(f"  col {key:20s}: created ✓ ({t})")
    elif status == 409:
        print(f"  col {key:20s}: exists")
    else:
        print(f"  col {key:20s}: FAILED status={status} body={(body or {}).get('message', '')[:100]}")

# 3. Create indexes
indexes = [
    {"key": "idx_user_id_is_active", "type": "key", "columns": ["user_id", "is_active"]},
    {"key": "idx_company_id_is_active", "type": "key", "columns": ["company_id", "is_active"]},
]

for idx in indexes:
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/indexes/{idx['key']}")
    if status == 200:
        print(f"  idx {idx['key']:30s}: exists")
        continue
    
    payload = {"databaseId": DATABASE_ID, "tableId": TABLE_ID, "key": idx["key"], "type": idx["type"], "columns": idx["columns"]}
    body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}/indexes", payload)
    if status in (200, 201, 202):
        print(f"  idx {idx['key']:30s}: created ✓")
    elif status == 409:
        print(f"  idx {idx['key']:30s}: exists")
    else:
        print(f"  idx {idx['key']:30s}: FAILED status={status}")

# 4. Final verification
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{TABLE_ID}")
if status == 200:
    print(f"\n  FINAL: bytesUsed={body.get('bytesUsed')} rowSecurity={body.get('rowSecurity')} perms={body.get('$permissions')}")

print(f"\n=== Done ===")
