/**
 * AUTO-GENERATED — do not edit by hand.
 * Source: /home/z/my-project/scripts/appwrite-schema.json
 *        (introspected from live Appwrite cloud database 69930d6100289effdb90)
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
 * Regenerate with: node /home/z/my-project/Keystone/scripts/gen-schema.mjs
 */
export const SCHEMA_SQL = `
  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Companies (id=companies) — 25 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS companies (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    name TEXT NOT NULL,
    industry TEXT NOT NULL,
    country TEXT,
    founded_date TEXT,
    website_url TEXT,
    registration_number TEXT,
    logo_file_id TEXT,
    address TEXT,
    phone TEXT,
    email TEXT,
    work_start_time TEXT,
    work_end_time TEXT,
    timezone TEXT,
    working_days TEXT,
    owner_user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    size TEXT NOT NULL,
    break_duration_minutes INTEGER,
    plan_tier TEXT DEFAULT 'free',
    plan_status TEXT DEFAULT 'active',
    employee_cap INTEGER DEFAULT 5,
    storage_cap_bytes INTEGER DEFAULT 104857600,
    storage_used_bytes INTEGER DEFAULT 0,
    owner_pending_email TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_companies_updated ON companies("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Users (id=users) — 15 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS users (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL,
    avatar_file_id TEXT,
    company_id TEXT NOT NULL,
    job_title TEXT,
    reports_to TEXT,
    employment_type TEXT NOT NULL,
    employment_status TEXT NOT NULL,
    join_date TEXT NOT NULL,
    exit_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    department_id TEXT,
    location_id TEXT,
    level INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_users_company ON users(company_id);
  CREATE INDEX IF NOT EXISTS idx_users_updated ON users("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Users Sensitive (id=users_sensitive) — 14 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS users_sensitive (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    user_id TEXT NOT NULL,
    company_id TEXT NOT NULL,
    salary_grade TEXT,
    salary_currency TEXT,
    phone TEXT,
    address TEXT,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    emergency_contact_relation TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    salary INTEGER,
    pay_currency TEXT DEFAULT 'USD',
    pay_grade_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_users_sensitive_company ON users_sensitive(company_id);
  CREATE INDEX IF NOT EXISTS idx_users_sensitive_updated ON users_sensitive("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_users_sensitive_user ON users_sensitive(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Departments (id=departments) — 8 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS departments (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    head_user_id TEXT,
    description TEXT,
    color TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    parent_department_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_departments_company ON departments(company_id);
  CREATE INDEX IF NOT EXISTS idx_departments_updated ON departments("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Locations (id=locations) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS locations (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT,
    is_primary INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    capacity INTEGER,
    employee_count INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_locations_company ON locations(company_id);
  CREATE INDEX IF NOT EXISTS idx_locations_updated ON locations("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Holidays (id=holidays) — 6 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS holidays (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    date TEXT NOT NULL,
    is_recurring INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_holidays_company ON holidays(company_id);
  CREATE INDEX IF NOT EXISTS idx_holidays_updated ON holidays("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Employment History (id=employment_history) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS employment_history (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    user_id TEXT NOT NULL,
    company_id TEXT NOT NULL,
    change_type TEXT NOT NULL,
    previous_value TEXT,
    new_value TEXT,
    effective_date TEXT NOT NULL,
    reason TEXT,
    approved_by TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_employment_history_company ON employment_history(company_id);
  CREATE INDEX IF NOT EXISTS idx_employment_history_updated ON employment_history("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_employment_history_user ON employment_history(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Onboarding Cases (id=onboarding_cases) — 12 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS onboarding_cases (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    start_date TEXT NOT NULL,
    status TEXT NOT NULL,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    template_id TEXT,
    current_day INTEGER NOT NULL,
    total_days INTEGER NOT NULL,
    completed_tasks_count INTEGER NOT NULL,
    total_tasks_count INTEGER NOT NULL,
    progress_percent INTEGER DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_onboarding_cases_company ON onboarding_cases(company_id);
  CREATE INDEX IF NOT EXISTS idx_onboarding_cases_updated ON onboarding_cases("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_onboarding_cases_user ON onboarding_cases(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Onboarding Tasks (id=onboarding_tasks) — 16 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS onboarding_tasks (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    phase TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    is_required INTEGER NOT NULL,
    status TEXT NOT NULL,
    assigned_to TEXT,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    case_id TEXT,
    template_task_id TEXT,
    sort_order INTEGER NOT NULL,
    due_date TEXT,
    assigned_to_role TEXT,
    completed_by TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_onboarding_tasks_company ON onboarding_tasks(company_id);
  CREATE INDEX IF NOT EXISTS idx_onboarding_tasks_updated ON onboarding_tasks("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_onboarding_tasks_user ON onboarding_tasks(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Offboarding Cases (id=offboarding_cases) — 12 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS offboarding_cases (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    initiated_by TEXT NOT NULL,
    reason TEXT NOT NULL,
    last_working_date TEXT NOT NULL,
    status TEXT NOT NULL,
    current_step TEXT NOT NULL,
    exit_interview_at TEXT,
    exit_interview_with TEXT,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    final_payslip_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_offboarding_cases_company ON offboarding_cases(company_id);
  CREATE INDEX IF NOT EXISTS idx_offboarding_cases_updated ON offboarding_cases("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_offboarding_cases_user ON offboarding_cases(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Offboarding Assets (id=offboarding_assets) — 8 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS offboarding_assets (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    asset_name TEXT NOT NULL,
    is_returned INTEGER NOT NULL,
    returned_at TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    case_id TEXT,
    asset_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_offboarding_assets_company ON offboarding_assets(company_id);
  CREATE INDEX IF NOT EXISTS idx_offboarding_assets_updated ON offboarding_assets("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Leave Types (id=leave_types) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS leave_types (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    code TEXT NOT NULL,
    carry_forward INTEGER NOT NULL,
    is_paid INTEGER NOT NULL,
    color TEXT,
    created_at TEXT NOT NULL,
    default_allocation INTEGER NOT NULL,
    max_carry_forward INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_leave_types_company ON leave_types(company_id);
  CREATE INDEX IF NOT EXISTS idx_leave_types_updated ON leave_types("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Leave Balances (id=leave_balances) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS leave_balances (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    allocated_days REAL NOT NULL,
    used_days REAL NOT NULL,
    carry_forward_days REAL NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    leave_type_id TEXT,
    year INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_leave_balances_company ON leave_balances(company_id);
  CREATE INDEX IF NOT EXISTS idx_leave_balances_updated ON leave_balances("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_leave_balances_user ON leave_balances(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Leave Requests (id=leave_requests) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS leave_requests (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    is_half_day INTEGER NOT NULL,
    total_days REAL NOT NULL,
    created_at TEXT NOT NULL,
    leave_type_id TEXT,
    reason TEXT,
    approver_user_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_leave_requests_company ON leave_requests(company_id);
  CREATE INDEX IF NOT EXISTS idx_leave_requests_updated ON leave_requests("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_leave_requests_user ON leave_requests(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Attendance Records (id=attendance_records) — 13 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS attendance_records (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    check_in_time TEXT,
    check_out_time TEXT,
    work_hours REAL,
    is_late INTEGER NOT NULL,
    overtime_hours REAL,
    status TEXT NOT NULL,
    exception_notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    late_minutes INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_attendance_records_company ON attendance_records(company_id);
  CREATE INDEX IF NOT EXISTS idx_attendance_records_updated ON attendance_records("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_attendance_records_user ON attendance_records(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Payscale Config (id=payscale_config) — 8 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS payscale_config (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    pay_frequency TEXT NOT NULL,
    currency TEXT NOT NULL,
    first_pay_date TEXT NOT NULL,
    auto_approval_threshold REAL NOT NULL,
    setup_payscale_later INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    default_currency TEXT DEFAULT 'USD'
  );
  CREATE INDEX IF NOT EXISTS idx_payscale_config_company ON payscale_config(company_id);
  CREATE INDEX IF NOT EXISTS idx_payscale_config_updated ON payscale_config("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Pay Grades (id=pay_grades) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS pay_grades (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    grade_code TEXT NOT NULL,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    min_salary INTEGER NOT NULL,
    max_salary INTEGER NOT NULL,
    employee_count INTEGER,
    sort_order INTEGER NOT NULL,
    currency TEXT DEFAULT 'USD',
    department_id TEXT,
    role_name TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_pay_grades_company ON pay_grades(company_id);
  CREATE INDEX IF NOT EXISTS idx_pay_grades_updated ON pay_grades("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Salary Structures (id=salary_structures) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS salary_structures (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    role_name TEXT NOT NULL,
    min_bonus_percent REAL NOT NULL,
    max_bonus_percent REAL NOT NULL,
    created_at TEXT NOT NULL,
    department_id TEXT,
    min_base_salary INTEGER NOT NULL,
    max_base_salary INTEGER NOT NULL,
    min_allowance INTEGER NOT NULL,
    max_allowance INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_salary_structures_company ON salary_structures(company_id);
  CREATE INDEX IF NOT EXISTS idx_salary_structures_updated ON salary_structures("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Pay Components (id=pay_components) — 8 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS pay_components (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    is_mandatory INTEGER NOT NULL,
    is_active INTEGER NOT NULL,
    calculation_type TEXT NOT NULL,
    value REAL NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_pay_components_company ON pay_components(company_id);
  CREATE INDEX IF NOT EXISTS idx_pay_components_updated ON pay_components("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Payslips (id=payslips) — 15 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS payslips (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    pay_period_start TEXT NOT NULL,
    pay_period_end TEXT NOT NULL,
    pay_date TEXT NOT NULL,
    pdf_file_id TEXT NOT NULL,
    breakdown_json TEXT NOT NULL,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    payroll_run_id TEXT,
    gross_pay INTEGER NOT NULL,
    total_earnings INTEGER NOT NULL,
    total_deductions INTEGER NOT NULL,
    lop_amount INTEGER NOT NULL,
    net_pay INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_payslips_company ON payslips(company_id);
  CREATE INDEX IF NOT EXISTS idx_payslips_updated ON payslips("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_payslips_user ON payslips(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Payroll Runs (id=payroll_runs) — 12 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS payroll_runs (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    pay_period_start TEXT NOT NULL,
    pay_period_end TEXT NOT NULL,
    pay_date TEXT NOT NULL,
    status TEXT NOT NULL,
    total_gross INTEGER NOT NULL,
    total_net INTEGER NOT NULL,
    initiated_by TEXT NOT NULL,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    total_employees INTEGER NOT NULL,
    currency TEXT DEFAULT 'USD'
  );
  CREATE INDEX IF NOT EXISTS idx_payroll_runs_company ON payroll_runs(company_id);
  CREATE INDEX IF NOT EXISTS idx_payroll_runs_updated ON payroll_runs("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Salary Changes (id=salary_changes) — 14 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS salary_changes (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    effective_date TEXT NOT NULL,
    status TEXT NOT NULL,
    requested_by TEXT NOT NULL,
    approved_by TEXT,
    approved_at TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    current_salary INTEGER NOT NULL,
    new_salary INTEGER NOT NULL,
    raise_amount INTEGER NOT NULL,
    raise_percent REAL NOT NULL,
    reason TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_salary_changes_company ON salary_changes(company_id);
  CREATE INDEX IF NOT EXISTS idx_salary_changes_updated ON salary_changes("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_salary_changes_user ON salary_changes(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Candidates (id=candidates) — 13 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS candidates (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    applied_position TEXT NOT NULL,
    source TEXT NOT NULL,
    resume_file_id TEXT,
    current_stage TEXT NOT NULL,
    applied_at TEXT NOT NULL,
    hired_at TEXT,
    notes TEXT NOT NULL,
    created_at TEXT NOT NULL,
    position_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_candidates_company ON candidates(company_id);
  CREATE INDEX IF NOT EXISTS idx_candidates_updated ON candidates("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Candidate Stage History (id=candidate_stage_history) — 7 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS candidate_stage_history (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    changed_by TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    candidate_id TEXT,
    from_stage TEXT NOT NULL,
    to_stage TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_candidate_stage_history_company ON candidate_stage_history(company_id);
  CREATE INDEX IF NOT EXISTS idx_candidate_stage_history_updated ON candidate_stage_history("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Positions (id=positions) — 7 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS positions (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    department_id TEXT,
    candidate_count INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_positions_company ON positions(company_id);
  CREATE INDEX IF NOT EXISTS idx_positions_updated ON positions("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Performance Cycles (id=performance_cycles) — 7 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS performance_cycles (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    status TEXT NOT NULL,
    avg_progress REAL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_performance_cycles_company ON performance_cycles(company_id);
  CREATE INDEX IF NOT EXISTS idx_performance_cycles_updated ON performance_cycles("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Goals (id=goals) — 12 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS goals (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    progress REAL NOT NULL,
    status TEXT NOT NULL,
    final_rating REAL,
    due_date TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    cycle_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_goals_company ON goals(company_id);
  CREATE INDEX IF NOT EXISTS idx_goals_updated ON goals("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_goals_user ON goals(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Key Results (id=key_results) — 12 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS key_results (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    progress REAL NOT NULL,
    rating REAL,
    rated_by TEXT,
    rated_at TEXT,
    created_at TEXT NOT NULL,
    goal_id TEXT,
    weight INTEGER NOT NULL,
    sort_order INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_key_results_company ON key_results(company_id);
  CREATE INDEX IF NOT EXISTS idx_key_results_updated ON key_results("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_key_results_user ON key_results(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Reviews (id=reviews) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS reviews (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    reviewer_id TEXT NOT NULL,
    type TEXT NOT NULL,
    rating REAL NOT NULL,
    feedback TEXT,
    status TEXT NOT NULL,
    last_review_date TEXT,
    next_review_date TEXT,
    created_at TEXT NOT NULL,
    cycle_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_reviews_company ON reviews(company_id);
  CREATE INDEX IF NOT EXISTS idx_reviews_updated ON reviews("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Assets (id=assets) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS assets (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    serial_number TEXT,
    purchase_date TEXT,
    status TEXT NOT NULL,
    assignee_user_id TEXT,
    assigned_at TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    purchase_value INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_assets_company ON assets(company_id);
  CREATE INDEX IF NOT EXISTS idx_assets_updated ON assets("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Courses (id=courses) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS courses (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    duration_hours REAL NOT NULL,
    thumbnail_file_id TEXT,
    is_active INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    enrolled_count INTEGER NOT NULL,
    content_url TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_courses_company ON courses(company_id);
  CREATE INDEX IF NOT EXISTS idx_courses_updated ON courses("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Training Sessions (id=training_sessions) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS training_sessions (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    title TEXT NOT NULL,
    scheduled_at TEXT NOT NULL,
    instructor_user_id TEXT,
    meeting_link TEXT,
    status TEXT NOT NULL,
    created_at TEXT NOT NULL,
    course_id TEXT,
    duration_minutes INTEGER NOT NULL,
    attendee_count INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_training_sessions_company ON training_sessions(company_id);
  CREATE INDEX IF NOT EXISTS idx_training_sessions_updated ON training_sessions("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Announcements (id=announcements) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS announcements (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    excerpt TEXT,
    category TEXT NOT NULL,
    is_pinned INTEGER NOT NULL,
    author_user_id TEXT NOT NULL,
    published_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    pinned_at TEXT,
    pinned_by TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_announcements_company ON announcements(company_id);
  CREATE INDEX IF NOT EXISTS idx_announcements_updated ON announcements("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Notifications (id=notifications) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS notifications (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    target_user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    payload TEXT,
    is_read INTEGER NOT NULL,
    action_label TEXT,
    action_type TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_notifications_company ON notifications(company_id);
  CREATE INDEX IF NOT EXISTS idx_notifications_updated ON notifications("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Documents (id=documents) — 13 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS documents (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    file_id TEXT NOT NULL,
    name TEXT NOT NULL,
    document_type TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    status TEXT NOT NULL,
    expiry_date TEXT,
    uploaded_by TEXT NOT NULL,
    verified_by TEXT,
    verified_at TEXT,
    created_at TEXT NOT NULL,
    size_bytes INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_documents_company ON documents(company_id);
  CREATE INDEX IF NOT EXISTS idx_documents_updated ON documents("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_documents_user ON documents(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Document Activity (id=document_activity) — 6 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS document_activity (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    document_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_document_activity_company ON document_activity(company_id);
  CREATE INDEX IF NOT EXISTS idx_document_activity_updated ON document_activity("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_document_activity_user ON document_activity(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Mood Checkins (id=mood_checkins) — 6 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS mood_checkins (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    mood_label TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL,
    mood_score INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_mood_checkins_company ON mood_checkins(company_id);
  CREATE INDEX IF NOT EXISTS idx_mood_checkins_updated ON mood_checkins("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_mood_checkins_user ON mood_checkins(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Wellness Challenges (id=wellness_challenges) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS wellness_challenges (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    challenge_id TEXT NOT NULL,
    unit TEXT NOT NULL,
    status TEXT NOT NULL,
    started_at TEXT NOT NULL,
    completed_at TEXT,
    created_at TEXT NOT NULL,
    current_value INTEGER NOT NULL,
    target_value INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_wellness_challenges_company ON wellness_challenges(company_id);
  CREATE INDEX IF NOT EXISTS idx_wellness_challenges_updated ON wellness_challenges("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_wellness_challenges_user ON wellness_challenges(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Recognitions (id=recognitions) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS recognitions (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    from_user_id TEXT NOT NULL,
    to_user_id TEXT NOT NULL,
    type TEXT NOT NULL,
    message TEXT NOT NULL,
    liked_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    points INTEGER NOT NULL,
    like_count INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_recognitions_company ON recognitions(company_id);
  CREATE INDEX IF NOT EXISTS idx_recognitions_updated ON recognitions("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Expense Claims (id=expense_claims) — 14 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS expense_claims (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    merchant TEXT NOT NULL,
    currency TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT,
    receipt_file_id TEXT,
    status TEXT NOT NULL,
    approved_by TEXT,
    approved_at TEXT,
    rejection_reason TEXT,
    created_at TEXT NOT NULL,
    amount INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_expense_claims_company ON expense_claims(company_id);
  CREATE INDEX IF NOT EXISTS idx_expense_claims_updated ON expense_claims("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_expense_claims_user ON expense_claims(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Travel Trips (id=travel_trips) — 15 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS travel_trips (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    destination TEXT NOT NULL,
    purpose TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    currency TEXT NOT NULL,
    status TEXT NOT NULL,
    approved_by TEXT,
    approved_at TEXT,
    bookings TEXT,
    created_at TEXT NOT NULL,
    estimated_cost INTEGER NOT NULL,
    actual_cost INTEGER
  );
  CREATE INDEX IF NOT EXISTS idx_travel_trips_company ON travel_trips(company_id);
  CREATE INDEX IF NOT EXISTS idx_travel_trips_updated ON travel_trips("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_travel_trips_user ON travel_trips(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Tickets (id=tickets) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS tickets (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    subject TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    priority TEXT NOT NULL,
    status TEXT NOT NULL,
    created_by TEXT NOT NULL,
    assigned_to TEXT,
    resolved_at TEXT,
    resolution_notes TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_tickets_company ON tickets(company_id);
  CREATE INDEX IF NOT EXISTS idx_tickets_updated ON tickets("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Surveys (id=surveys) — 12 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS surveys (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    status TEXT NOT NULL,
    questions_json TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    response_count INTEGER NOT NULL,
    is_anonymous INTEGER DEFAULT false
  );
  CREATE INDEX IF NOT EXISTS idx_surveys_company ON surveys(company_id);
  CREATE INDEX IF NOT EXISTS idx_surveys_updated ON surveys("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Survey Responses (id=survey_responses) — 5 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS survey_responses (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    answers_json TEXT NOT NULL,
    submitted_at TEXT NOT NULL,
    survey_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_survey_responses_company ON survey_responses(company_id);
  CREATE INDEX IF NOT EXISTS idx_survey_responses_updated ON survey_responses("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_survey_responses_user ON survey_responses(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Benefit Enrollments (id=benefit_enrollments) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS benefit_enrollments (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    benefit_name TEXT NOT NULL,
    plan_name TEXT NOT NULL,
    status TEXT NOT NULL,
    enrolled_at TEXT NOT NULL,
    auto_renew INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    monthly_cost INTEGER NOT NULL,
    plan_year INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_benefit_enrollments_company ON benefit_enrollments(company_id);
  CREATE INDEX IF NOT EXISTS idx_benefit_enrollments_updated ON benefit_enrollments("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_benefit_enrollments_user ON benefit_enrollments(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Beneficiaries (id=beneficiaries) — 7 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS beneficiaries (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    relationship TEXT NOT NULL,
    date_of_birth TEXT,
    is_primary INTEGER NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_beneficiaries_company ON beneficiaries(company_id);
  CREATE INDEX IF NOT EXISTS idx_beneficiaries_updated ON beneficiaries("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_beneficiaries_user ON beneficiaries(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Shifts (id=shifts) — 10 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS shifts (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    date TEXT NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL,
    shift_type TEXT NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    department_id TEXT,
    location_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_shifts_company ON shifts(company_id);
  CREATE INDEX IF NOT EXISTS idx_shifts_updated ON shifts("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_shifts_user ON shifts(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Audit Logs (id=audit_logs) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS audit_logs (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    actor_user_id TEXT NOT NULL,
    action TEXT NOT NULL,
    target_type TEXT,
    target_id TEXT,
    payload TEXT,
    ip_address TEXT,
    user_agent TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_audit_logs_company ON audit_logs(company_id);
  CREATE INDEX IF NOT EXISTS idx_audit_logs_updated ON audit_logs("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Company Preferences (id=company_preferences) — 8 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS company_preferences (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    enabled_features TEXT NOT NULL,
    enabled_levels TEXT NOT NULL,
    level_labels TEXT NOT NULL,
    late_grace_period_minutes INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    auto_approve_expense_threshold INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_company_preferences_company ON company_preferences(company_id);
  CREATE INDEX IF NOT EXISTS idx_company_preferences_updated ON company_preferences("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Feature Flags (id=feature_flags) — 6 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS feature_flags (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL,
    is_premium INTEGER NOT NULL,
    icon_name TEXT,
    sort_order INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_feature_flags_updated ON feature_flags("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Onboarding Templates (id=onboarding_templates) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS onboarding_templates (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    target_departments TEXT NOT NULL,
    duration_days INTEGER NOT NULL,
    pre_boarding_enabled INTEGER NOT NULL,
    is_active INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    used_count INTEGER NOT NULL,
    target_role_category TEXT DEFAULT 'all',
    automation_rules TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_onboarding_templates_company ON onboarding_templates(company_id);
  CREATE INDEX IF NOT EXISTS idx_onboarding_templates_updated ON onboarding_templates("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Onboarding Template Tasks (id=onboarding_template_tasks) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS onboarding_template_tasks (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    phase TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    task_type TEXT NOT NULL,
    is_required INTEGER NOT NULL,
    timing_label TEXT,
    template_id TEXT,
    sort_order INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_onboarding_template_tasks_company ON onboarding_template_tasks(company_id);
  CREATE INDEX IF NOT EXISTS idx_onboarding_template_tasks_updated ON onboarding_template_tasks("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Onboarding Template Documents (id=onboarding_template_documents) — 7 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS onboarding_template_documents (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    document_type TEXT NOT NULL,
    is_required INTEGER NOT NULL,
    has_expiry INTEGER NOT NULL,
    is_conditional INTEGER NOT NULL,
    condition_description TEXT,
    template_id TEXT
  );
  CREATE INDEX IF NOT EXISTS idx_onboarding_template_documents_company ON onboarding_template_documents(company_id);
  CREATE INDEX IF NOT EXISTS idx_onboarding_template_documents_updated ON onboarding_template_documents("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Device Tokens (id=device_tokens) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS device_tokens (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    user_id TEXT NOT NULL,
    company_id TEXT NOT NULL,
    expo_token TEXT NOT NULL,
    platform TEXT NOT NULL,
    app_version TEXT,
    is_active INTEGER NOT NULL,
    last_used_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_device_tokens_company ON device_tokens(company_id);
  CREATE INDEX IF NOT EXISTS idx_device_tokens_updated ON device_tokens("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_device_tokens_user ON device_tokens(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Company Approval Policies (id=company_approval_policies) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS company_approval_policies (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    configured_at TEXT,
    created_at TEXT NOT NULL,
    leave_approvers TEXT DEFAULT 'direct_manager,owner',
    expense_approvers TEXT DEFAULT 'direct_manager,owner',
    expense_auto_approve_threshold_cents INTEGER DEFAULT 0,
    document_verifiers TEXT DEFAULT 'owner',
    offboarding_initiators TEXT DEFAULT 'hr,administrator,owner',
    offboarding_finalizers TEXT DEFAULT 'administrator,owner'
  );
  CREATE INDEX IF NOT EXISTS idx_company_approval_policies_company ON company_approval_policies(company_id);
  CREATE INDEX IF NOT EXISTS idx_company_approval_policies_updated ON company_approval_policies("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Calendar Events (id=calendar_events) — 8 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS calendar_events (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    user_name TEXT NOT NULL,
    leave_type TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    leave_request_id TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_calendar_events_company ON calendar_events(company_id);
  CREATE INDEX IF NOT EXISTS idx_calendar_events_updated ON calendar_events("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_calendar_events_user ON calendar_events(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Department Memberships (id=department_memberships) — 6 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS department_memberships (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    department_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    dept_role TEXT DEFAULT 'member',
    is_primary INTEGER DEFAULT false
  );
  CREATE INDEX IF NOT EXISTS idx_department_memberships_company ON department_memberships(company_id);
  CREATE INDEX IF NOT EXISTS idx_department_memberships_updated ON department_memberships("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_department_memberships_user ON department_memberships(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Promo Codes (id=promo_codes) — 13 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS promo_codes (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    code TEXT NOT NULL,
    discount_percent INTEGER NOT NULL,
    duration_value INTEGER NOT NULL,
    linked_user_id TEXT,
    max_redemptions INTEGER,
    expires_at TEXT,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    notes TEXT,
    duration_unit TEXT DEFAULT 'months',
    redemption_type TEXT DEFAULT 'one_time',
    applies_to_tier TEXT DEFAULT 'any',
    redemptions_count INTEGER DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS idx_promo_codes_updated ON promo_codes("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Subscriptions (id=subscriptions) — 13 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS subscriptions (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    company_id TEXT NOT NULL,
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    bkash_payment_id TEXT,
    current_period_start TEXT,
    current_period_end TEXT,
    promo_code_id TEXT,
    promo_discount_percent INTEGER,
    promo_duration_months INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    plan_tier TEXT DEFAULT 'free',
    plan_status TEXT DEFAULT 'active'
  );
  CREATE INDEX IF NOT EXISTS idx_subscriptions_company ON subscriptions(company_id);
  CREATE INDEX IF NOT EXISTS idx_subscriptions_updated ON subscriptions("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Termination Records (id=termination_records) — 11 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS termination_records (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    target_user_id TEXT NOT NULL,
    target_user_email TEXT NOT NULL,
    company_id TEXT NOT NULL,
    company_name TEXT NOT NULL,
    terminated_by_user_id TEXT NOT NULL,
    terminated_by_name TEXT NOT NULL,
    terminated_by_email TEXT NOT NULL,
    hr_contact_email TEXT,
    reason TEXT,
    terminated_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_termination_records_company ON termination_records(company_id);
  CREATE INDEX IF NOT EXISTS idx_termination_records_updated ON termination_records("$updatedAt");

  -- ═══════════════════════════════════════════════════════════════════
  -- Table: Course Assignments (id=course_assignments) — 9 columns
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS course_assignments (
    "$id" TEXT PRIMARY KEY NOT NULL,
    "$createdAt" TEXT,
    "$updatedAt" TEXT,
    _cached_at INTEGER NOT NULL DEFAULT 0,
    assigned_by TEXT NOT NULL,
    user_id TEXT NOT NULL,
    company_id TEXT NOT NULL,
    assigned_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    course_id TEXT,
    completed_at TEXT,
    status TEXT NOT NULL,
    progress INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_course_assignments_company ON course_assignments(company_id);
  CREATE INDEX IF NOT EXISTS idx_course_assignments_updated ON course_assignments("$updatedAt");
  CREATE INDEX IF NOT EXISTS idx_course_assignments_user ON course_assignments(user_id);

  -- ═══════════════════════════════════════════════════════════════════
  -- Sync metadata (not from Appwrite — tracks incremental sync state)
  -- ═══════════════════════════════════════════════════════════════════
  CREATE TABLE IF NOT EXISTS _sync_meta (
    table_name TEXT NOT NULL,
    query_hash TEXT NOT NULL,
    last_sync_at INTEGER NOT NULL,
    last_cursor TEXT,
    reached_end INTEGER NOT NULL DEFAULT 0,
    newest_updated_at INTEGER,
    PRIMARY KEY (table_name, query_hash)
  );

  CREATE TABLE IF NOT EXISTS _local_pinned_announcements (
    user_id TEXT NOT NULL,
    announcement_id TEXT NOT NULL,
    pinned_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, announcement_id)
  );

  CREATE TABLE IF NOT EXISTS _cache_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`;

/**
 * All 61 Appwrite tables that have identical local SQLite mirrors.
 */
export const CACHED_TABLES: string[] = ["companies","users","users_sensitive","departments","locations","holidays","employment_history","onboarding_cases","onboarding_tasks","offboarding_cases","offboarding_assets","leave_types","leave_balances","leave_requests","attendance_records","payscale_config","pay_grades","salary_structures","pay_components","payslips","payroll_runs","salary_changes","candidates","candidate_stage_history","positions","performance_cycles","goals","key_results","reviews","assets","courses","training_sessions","announcements","notifications","documents","document_activity","mood_checkins","wellness_challenges","recognitions","expense_claims","travel_trips","tickets","surveys","survey_responses","benefit_enrollments","beneficiaries","shifts","audit_logs","company_preferences","feature_flags","onboarding_templates","onboarding_template_tasks","onboarding_template_documents","device_tokens","company_approval_policies","calendar_events","department_memberships","promo_codes","subscriptions","termination_records","course_assignments"];

/**
 * Tables that are "reference data" — rarely change, safe to cache for 24h+.
 * These get longer TTLs in the sync engine.
 */
export const REFERENCE_TABLES = new Set([
  "companies", "departments", "locations", "holidays", "leave_types",
  "pay_grades", "salary_structures", "pay_components", "payscale_config",
  "company_preferences", "company_approval_policies", "feature_flags",
  "onboarding_templates", "onboarding_template_tasks", "onboarding_template_documents",
  "positions",
  // Added 2026-09-10: these tables change rarely and were previously
  // given inconsistent per-screen ttlMs overrides (5min/30s/1min/24h
  // depending on the screen). Adding them here makes the default 24h
  // apply everywhere, and removes the need for screen-level overrides.
  "users",          // profiles: status flips occasionally, job_title changes rare
  "users_sensitive", // salary/SSN: changes only on compensation updates
  "performance_cycles", // cycle metadata; created at start, status flips at end
  "courses",         // course catalog; created once, edited rarely
  "training_sessions", // session definitions; created once, rarely mutated
  "announcements",  // created/deleted occasionally; rows are immutable after creation
  "calendar_events", // leave/event entries; immutable after creation, new rows added on approval
  "beneficiaries",   // per-user dependent records; rarely change
]);

/**
 * Tables that are "history" — append-only, never edited after creation.
 * Once cached, these rows never change. The sync engine only needs to fetch
 * NEW rows (created after our newest cached $createdAt), never updates.
 */
export const HISTORY_TABLES = new Set([
  "payslips", "payroll_runs", "attendance_records", "mood_checkins",
  "recognitions", "audit_logs", "employment_history", "candidate_stage_history",
  "document_activity", "salary_changes", "leave_requests",
  "expense_claims", "travel_trips", "tickets", "survey_responses",
  "termination_records", "offboarding_cases", "offboarding_assets",
]);
