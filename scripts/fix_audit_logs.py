#!/usr/bin/env python3
"""Fix audit_logs table:
- Switch rowSecurity to true (was false — caused cross-tenant leak)
- Update table-level permissions: allow create from all keystone labels,
  remove table-level read (per-row RLS only)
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
        elif method == "PUT":
            r = requests.put(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        return r.json() if r.text else {}, r.status_code
    except Exception as e:
        return {"_err": str(e)[:200]}, -1

print("=== Fixing audit_logs table ===\n")

# Get current state
body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/audit_logs")
if status != 200:
    print(f"ERROR: audit_logs table not found: {status}")
    exit(1)

print(f"BEFORE:")
print(f"  rowSecurity: {body.get('rowSecurity')}")
print(f"  permissions:  {body.get('$permissions')}")

# Update permissions + rowSecurity
payload = {
    "databaseId": DATABASE_ID,
    "tableId": "audit_logs",
    "name": body.get("name", "Audit Logs"),
    "permissions": [
        'create("label:keystoneEmployee")',
        'create("label:keystoneManager")',
        'create("label:keystoneHr")',
        'create("label:keystoneAdministrator")',
        'create("label:keystoneOwner")',
        # No read at table level — per-row RLS only
    ],
    "rowSecurity": True,  # CRITICAL: was false, caused cross-tenant leak
    "enabled": True,
}

body, status = call("PUT", f"/tablesdb/{DATABASE_ID}/tables/audit_logs", payload)
if status in (200, 201):
    print(f"\nAFTER:")
    print(f"  rowSecurity: {body.get('rowSecurity')}")
    print(f"  permissions: {body.get('$permissions')}")
    print(f"\n✓ audit_logs table fixed — rowSecurity=true, per-row RLS enforced")
else:
    print(f"\nFAILED: status={status} body={body}")

print("\n=== Done ===")
