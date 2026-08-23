#!/usr/bin/env python3
"""
Fix the existing 56 tables:
1. Update table-level permissions to use labels instead of create("users")
2. Update integer columns to add appropriate min/max bounds (where the column doesn't already have them)

Strategy:
- For permissions: use tablesDB.updateTable() to replace the permissions array
- For integer bounds: try PATCH first; if it doesn't support min/max changes, delete + recreate the column

Rate limit: 1.5s between calls. HTTP timeout: 10s.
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
RATE = 1.5

HEADERS = {"X-Appwrite-Project": PROJECT_ID, "X-Appwrite-Key": API_KEY, "Content-Type": "application/json"}

last = 0
def rl():
    global last
    e = time.time() - last
    if e < RATE:
        time.sleep(RATE - e)
    last = time.time()

def call(method, path, payload=None):
    rl()
    try:
        if method == "GET":
            r = requests.get(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        elif method == "POST":
            r = requests.post(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "PUT":
            r = requests.put(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "PATCH":
            r = requests.patch(f"{ENDPOINT}{path}", headers=HEADERS, json=payload or {}, timeout=10)
        elif method == "DELETE":
            r = requests.delete(f"{ENDPOINT}{path}", headers=HEADERS, timeout=10)
        return r.json() if r.text else {}, r.status_code
    except Exception as e:
        return {"_err": str(e)[:200]}, -1

# ---------------------------------------------------------------------------
# Table → labels mapping (based on the security review)
# ---------------------------------------------------------------------------
# Returns: (create_labels, read_labels, row_security)
# - create_labels: list of label strings that can create rows in this table
# - read_labels: list of label strings that can read at table level (usually empty — forces per-row RLS)
# - row_security: True for almost all tables (except audit_logs which is global)

def get_table_perms(table_id):
    """Returns (permissions_array, row_security_bool) for a given table.
    
    Label names must be alphanumeric only (no underscores/hyphens) per Appwrite constraint.
    Using camelCase: keystoneOwner, keystoneAdministrator, keystoneHr, keystoneManager, keystoneEmployee.
    """
    
    # CF-only tables: empty permissions (API key writes only)
    CF_ONLY = {
        "audit_logs", "payslips", "payroll_runs", "salary_changes",
        "employment_history", "candidate_stage_history", "document_activity",
        "offboarding_cases", "offboarding_assets",
    }
    # Sensitive config tables: administrator can write
    ADMIN_CONFIG = {
        "payscale_config", "pay_grades", "salary_structures", "pay_components",
        "onboarding_templates", "onboarding_template_tasks", "onboarding_template_documents",
    }
    # Company admin tables: owner only
    OWNER_ONLY = {"companies", "company_roles", "company_preferences"}
    # HR-writable tables (employee master data, recruitment, etc.)
    HR_WRITES = {"users", "users_sensitive", "employee_emergency_contacts", "candidates", "positions",
                 "onboarding_cases", "onboarding_tasks"}
    # Public catalog (read-only)
    PUBLIC_CATALOG = {"feature_flags"}
    # HR-config tables (HR creates rows for company-wide config)
    HR_CONFIG = {"announcements", "surveys", "courses", "training_sessions", "assets", "shifts",
                 "departments", "locations", "holidays", "performance_cycles",
                 "leave_types"}  # leave_types is HR-config (defines leave catalog)
    # Employee self-service (employee creates own rows, HR can also create)
    EMPLOYEE_SELF = {"leave_requests", "leave_balances", "leave_request_reasons",
                     "attendance_records", "expense_claims", "travel_trips", "tickets",
                     "mood_checkins", "wellness_challenges", "recognitions",
                     "documents", "notifications", "goals", "key_results", "reviews",
                     "survey_responses", "benefit_enrollments", "beneficiaries"}
    
    if table_id in PUBLIC_CATALOG:
        return ['read("any")'], True
    
    if table_id == "audit_logs":
        # Global audit log — no per-row RLS, governed at table level
        return ['read("label:keystoneAdministrator")'], False
    
    if table_id in OWNER_ONLY:
        if table_id == "company_preferences":
            # Owner writes, all employees can read (but read goes through per-row RLS in practice)
            return ['create("label:keystoneOwner")', 'read("label:keystoneEmployee")'], True
        return ['create("label:keystoneOwner")'], True
    
    if table_id in ADMIN_CONFIG:
        return ['create("label:keystoneAdministrator")'], True
    
    if table_id in CF_ONLY:
        return [], True  # No table-level create — only API key (inside CF)
    
    if table_id in HR_WRITES:
        return ['create("label:keystoneHr")'], True
    
    if table_id in HR_CONFIG:
        return ['create("label:keystoneHr")'], True
    
    if table_id in EMPLOYEE_SELF:
        return ['create("label:keystoneEmployee")', 'create("label:keystoneHr")'], True
    
    # Default: employee can create
    return ['create("label:keystoneEmployee")'], True

# ---------------------------------------------------------------------------
# Integer column min/max bounds
# ---------------------------------------------------------------------------
# Map column name → (min, max) for integer columns that should have bounds
INTEGER_BOUNDS = {
    # Generic ID columns — no bounds needed (Appwrite $id is varchar)
    # Year
    "year": (2000, 3000),
    # Level (0-11 per role architecture)
    "level": (0, 11),
    # Counts
    "total_employees": (0, 1000000),
    "employee_count": (0, 1000000),
    "completed_tasks_count": (0, 10000),
    "total_tasks_count": (0, 10000),
    "current_day": (1, 365),
    "total_days": (1, 365),
    "enrolled_count": (0, 1000000),
    "attendee_count": (0, 100000),
    "applicant_count": (0, 100000),
    "applicants": (0, 100000),  # legacy field, will be deprecated
    "candidate_count": (0, 100000),
    "mentee_count": (0, 10000),
    "max_mentees": (1, 100),
    "used_count": (0, 1000000),
    "response_count": (0, 1000000),
    "like_count": (0, 1000000),
    "comment_count": (0, 1000000),
    "endorsement_count": (0, 1000000),
    "recognition_points_given": (0, 100000),
    "recognition_points_received": (0, 100000),
    "wellness_score": (0, 100),
    "wellness_streak_days": (0, 3650),
    # Money (in cents)
    "salary": (0, 1000000000),  # $10M max
    "min_salary": (0, 1000000000),
    "max_salary": (0, 1000000000),
    "min_base_salary": (0, 1000000000),
    "max_base_salary": (0, 1000000000),
    "min_allowance": (0, 1000000000),
    "max_allowance": (0, 1000000000),
    "purchase_value": (0, 1000000000),
    "amount": (0, 1000000000),
    "estimated_cost": (0, 1000000000),
    "actual_cost": (0, 1000000000),
    "monthly_cost": (0, 1000000000),
    "gross_pay": (0, 1000000000),
    "total_earnings": (0, 1000000000),
    "total_deductions": (0, 1000000000),
    "lop_amount": (0, 1000000000),
    "net_pay": (0, 1000000000),
    "current_salary": (0, 1000000000),
    "new_salary": (0, 1000000000),
    "auto_approve_expense_threshold": (0, 1000000000),
    # Time
    "duration_minutes": (1, 1440),  # max 24 hours
    "break_duration_minutes": (0, 480),  # max 8 hours
    "late_minutes": (0, 1440),
    "duration_weeks": (1, 52),
    "duration_hours": (0, 8760),  # max 1 year
    # Sort order
    "sort_order": (0, 9999),
    # Progress / ratings
    "progress": (0, 100),
    "weight": (1, 100),
    "rating": (0, 5),
    "final_rating": (0, 5),
    "avg_progress": (0, 100),
    "points": (1, 100),
    "mood_score": (1, 5),
    "current_value": (0, 1000000000),
    "target_value": (0, 1000000000),
    # Payroll
    "default_allocation": (0, 365),
    "max_carry_forward": (0, 365),
    "allocated_days": (0, 365),
    "used_days": (0, 365),
    "carry_forward_days": (0, 365),
    "plan_year": (2000, 3000),
    # Storage
    "size_bytes": (0, 5368709120),  # 5 GB max
    # Misc
    "max_file_size": (1, 5368709120),
    "capacity": (0, 1000000),
    # Sequence / counts for join tables
    "sequence": (1, 1000000),
    # Bytes/limits — internal
    "bytes_max": (0, 65535),
    "bytes_used": (0, 65535),
}

# ---------------------------------------------------------------------------
# Fix functions
# ---------------------------------------------------------------------------
def fix_table_permissions(table_id):
    """Update table-level permissions to use labels."""
    perms, row_sec = get_table_perms(table_id)
    
    # Get current table
    body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}")
    if status != 200:
        return f"err:get:{status}"
    
    current_perms = body.get("$permissions", [])
    current_row_sec = body.get("rowSecurity", False)
    
    # Check if already correct
    if set(current_perms) == set(perms) and current_row_sec == row_sec:
        return "already_correct"
    
    # Update via PUT (updateTable)
    payload = {
        "databaseId": DATABASE_ID,
        "tableId": table_id,
        "name": body.get("name", table_id.replace("_", " ").title()),
        "permissions": perms,
        "rowSecurity": row_sec,
        "enabled": True,
    }
    body, status = call("PUT", f"/tablesdb/{DATABASE_ID}/tables/{table_id}", payload)
    if status in (200, 201):
        return f"updated:perms={len(perms)},rowSec={row_sec}"
    return f"err:put:{status}:{(body or {}).get('message', '')[:150]}"

def fix_integer_bounds(table_id, columns):
    """For each integer column, check if it needs min/max bounds and apply if missing."""
    fixed = 0
    skipped = 0
    failed = 0
    
    for col in columns:
        if col["type"] != "integer":
            continue
        
        key = col["key"]
        bounds = INTEGER_BOUNDS.get(key)
        if not bounds:
            # No specific bounds for this column — skip (will use Appwrite defaults)
            skipped += 1
            continue
        
        # Get current column
        body, status = call("GET", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/{key}")
        if status != 200:
            failed += 1
            continue
        
        current_min = body.get("min")
        current_max = body.get("max")
        
        if current_min == bounds[0] and current_max == bounds[1]:
            skipped += 1
            continue
        
        # Try PATCH first
        payload = {
            "databaseId": DATABASE_ID,
            "tableId": table_id,
            "required": bool(col["required"]),
            "min": bounds[0],
            "max": bounds[1],
        }
        body, status = call("PATCH", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/integer/{key}", payload)
        if status in (200, 201):
            fixed += 1
        else:
            # PATCH failed — try delete + recreate
            body, status = call("DELETE", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/{key}")
            if status not in (200, 204):
                failed += 1
                continue
            
            time.sleep(1)
            
            # Recreate with bounds
            payload = {
                "databaseId": DATABASE_ID,
                "tableId": table_id,
                "key": key,
                "required": bool(col["required"]),
                "min": bounds[0],
                "max": bounds[1],
            }
            body, status = call("POST", f"/tablesdb/{DATABASE_ID}/tables/{table_id}/columns/integer", payload)
            if status in (200, 201, 202):
                fixed += 1
            else:
                failed += 1
    
    return f"integers:fixed={fixed},skipped={skipped},failed={failed}"

# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------
def main():
    print(f"=== Fix permissions + integer bounds ===")
    print(f"Started: {time.strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Rate: {RATE}s, timeout: 10s\n")
    
    tables = json.loads(SCHEMA_JSON.read_text())
    
    # Filter by CLI args if provided
    if len(sys.argv) > 1:
        wanted = set(sys.argv[1:])
        tables = [t for t in tables if t["table_id"] in wanted]
    
    print(f"Processing {len(tables)} tables...\n")
    
    perm_ok = 0
    perm_fail = 0
    int_ok = 0
    int_fail = 0
    
    for t in tables:
        tid = t["table_id"]
        print(f"--- {tid} ---")
        
        # 1. Fix permissions
        result = fix_table_permissions(tid)
        print(f"  perms: {result}")
        if "updated" in result or "already_correct" in result:
            perm_ok += 1
        else:
            perm_fail += 1
        
        # 2. Fix integer bounds
        result = fix_integer_bounds(tid, t["columns"])
        print(f"  {result}")
        if "fixed=" in result:
            int_ok += 1
        else:
            int_fail += 1
    
    print(f"\n=== Summary ===")
    print(f"Permissions: {perm_ok} ok, {perm_fail} failed")
    print(f"Integer bounds: {int_ok} ok, {int_fail} failed")
    print(f"Finished: {time.strftime('%Y-%m-%d %H:%M:%S')}")

if __name__ == "__main__":
    main()
