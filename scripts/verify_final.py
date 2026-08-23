#!/usr/bin/env python3
"""Final verification with proper pagination (offset-based)."""
import requests
import time

API_KEY = "standard_4aa656eabe4952d7634923e494085002f11edbd2ba12259302afa9e4bfe6638bd9a993c02bf043ad796954b3bc0e3349cad4bbb788ccf9b7038db8f8577dcaf1d53fe1a965203f24d0a7c30a06a32440e8baaeba203b546f6025f09014a3a6ab474d7e163fc302f047e712b55da95f9056647f68fba851a9006327fee41e0033"
PROJECT_ID = "698a0975000d2b5a47df"
DATABASE_ID = "69930d6100289effdb90"
ENDPOINT = "https://cloud.appwrite.io/v1"

HEADERS = {"X-Appwrite-Project": PROJECT_ID, "X-Appwrite-Key": API_KEY}

def get_all_tables():
    all_tables = []
    offset = 0
    while True:
        r = requests.get(f"{ENDPOINT}/tablesdb/{DATABASE_ID}/tables",
                         headers=HEADERS,
                         params={"limit": 100, "offset": offset},
                         timeout=15)
        if r.status_code != 200:
            print(f"Error at offset {offset}: {r.status_code} {r.text[:200]}")
            break
        data = r.json()
        tables = data.get("tables", [])
        all_tables.extend(tables)
        if len(tables) < 25:  # Appwrite caps at 25 per page
            break
        offset += len(tables)
        time.sleep(0.5)
    return all_tables

print("=" * 80)
print("FINAL VERIFICATION (offset-based pagination)")
print("=" * 80)

tables = get_all_tables()
print(f"\nTotal tables fetched: {len(tables)}")

# Categorize
print(f"\n{'Table':45s} {'Permissions':50s} {'rowSec':>7s}")
print("-" * 110)

categories = {"no_perms": [], "owner": [], "admin": [], "hr": [], "employee_hr": [], "employee": [], "public": [], "audit": [], "company_prefs": []}

for t in tables:
    tid = t["$id"]
    perms = t.get("$permissions", [])
    row_sec = t.get("rowSecurity", False)
    perm_str = " | ".join(perms) if perms else "(none)"
    print(f"  {tid:43s} {perm_str:50s} {str(row_sec):>7s}")
    
    if not perms:
        categories["no_perms"].append(tid)
    elif 'read("any")' in perm_str:
        categories["public"].append(tid)
    elif "label:keystoneAdministrator" in perm_str and "create" not in perm_str:
        categories["audit"].append(tid)
    elif "label:keystoneOwner" in perm_str and "label:keystoneEmployee" in perm_str:
        categories["company_prefs"].append(tid)
    elif "label:keystoneOwner" in perm_str:
        categories["owner"].append(tid)
    elif "label:keystoneAdministrator" in perm_str:
        categories["admin"].append(tid)
    elif "label:keystoneHr" in perm_str and "label:keystoneEmployee" in perm_str:
        categories["employee_hr"].append(tid)
    elif "label:keystoneHr" in perm_str:
        categories["hr"].append(tid)
    elif "label:keystoneEmployee" in perm_str:
        categories["employee"].append(tid)

print(f"\n--- Summary by category ---")
print(f"No permissions (CF-only, API key writes):  {len(categories['no_perms'])} tables")
print(f"  {categories['no_perms']}")
print(f"\nOwner-only (create label:keystoneOwner):  {len(categories['owner'])} tables")
print(f"  {categories['owner']}")
print(f"\nAdministrator-only (create keystoneAdministrator): {len(categories['admin'])} tables")
print(f"  {categories['admin']}")
print(f"\nHR-only (create keystoneHr):               {len(categories['hr'])} tables")
print(f"  {categories['hr']}")
print(f"\nEmployee + HR (both create):              {len(categories['employee_hr'])} tables")
print(f"  {categories['employee_hr']}")
print(f"\nEmployee-only (create keystoneEmployee):  {len(categories['employee'])} tables")
print(f"  {categories['employee']}")
print(f"\nCompany preferences (owner create, employee read): {len(categories['company_prefs'])} tables")
print(f"  {categories['company_prefs']}")
print(f"\nPublic read (feature_flags):              {len(categories['public'])} tables")
print(f"  {categories['public']}")
print(f"\nAudit log (admin read, no create):        {len(categories['audit'])} tables")
print(f"  {categories['audit']}")

# Security check
print(f"\n--- Security check ---")
bad_users = [t["$id"] for t in tables if any('create("users")' in p for p in t.get("$permissions", []))]
if bad_users:
    print(f"  ⚠️ Tables still using create(\"users\"): {bad_users}")
else:
    print(f"  ✓ No tables use create(\"users\") — all use label-based permissions")

no_row_sec = [t["$id"] for t in tables if not t.get("rowSecurity", False)]
print(f"  Tables with rowSecurity=False: {no_row_sec}")
print(f"    (audit_logs is correct — global, no per-row RLS)")
print(f"    (feature_flags is correct — public catalog)")

# Buckets
print(f"\n--- Storage buckets ---")
r = requests.get(f"{ENDPOINT}/storage/buckets", headers=HEADERS, params={"limit": 100}, timeout=15)
buckets = r.json().get("buckets", []) if r.status_code == 200 else []
print(f"Total buckets: {len(buckets)}")
for b in buckets:
    bid = b.get("$id", "?")
    fs = b.get("fileSecurity")
    perms = b.get("$permissions", [])
    print(f"  {bid:25s} fileSecurity={fs} perms={perms}")
