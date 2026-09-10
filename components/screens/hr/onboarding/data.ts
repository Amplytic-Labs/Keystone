export type OnboardingStatus = "in_progress" | "completed" | "on_hold";

export type OnboardingCaseRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  template_id: string | null;
  start_date: string;
  current_day: number;
  current_step: string | null;
  total_days: number;
  total_tasks_count: number;
  progress_percent: number;
  status: string;
  initiated_by: string;
  completed_at: string | null;
  created_at: string;
};

export type OnboardingTaskRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  case_id: string;
  user_id: string;
  template_task_id: string | null;
  phase: string;
  title: string;
  description: string | null;
  is_required: boolean;
  status: string;
  task_type: string;
  assigned_to: string | null;
  assigned_to_role: string | null;
  sort_order: number;
  due_date: string | null;
  completed_at: string | null;
  completed_by: string | null;
  timing_label: string | null;
  created_at: string;
};

export type OnboardingTemplateRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
  description: string | null;
  duration_days: number;
  is_active: boolean;
  pre_boarding_enabled: boolean;
  target_departments: string | null;
  target_role_category: string | null;
  used_count: number;
  created_at: string;
};

export type OnboardingTemplateTaskRow = {
  $id: string;
  $createdAt: string;
  template_id: string;
  company_id: string;
  phase: string;
  title: string;
  description: string | null;
  is_required: boolean;
  task_type: string;
  sort_order: number;
};

export type UserProfileRow = {
  $id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  department_id: string | null;
  employment_status: string;
  company_id: string;
};

export const TASK_PHASE_LABELS: Record<string, string> = {
  preboarding: "Pre-boarding",
  day1: "Day 1",
  week1: "Week 1",
  month1: "Month 1",
  month3: "Month 3",
};

export const TASK_TYPE_LABELS: Record<string, string> = {
  auto: "Auto",
  form: "Form",
  meeting: "Meeting",
  manual: "Manual",
  document: "Document",
  training: "Training",
};

export function phaseLabel(phase: string): string {
  return TASK_PHASE_LABELS[phase] || phase;
}

export function taskTypeLabel(type: string): string {
  return TASK_TYPE_LABELS[type] || type;
}

export function initialsFromName(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

export function computeDueDate(phase: string, startDate: Date): string {
  const base = new Date(startDate);
  switch (phase) {
    case "preboarding":
      base.setDate(base.getDate() - 1);
      break;
    case "day1":
      break;
    case "week1":
      base.setDate(base.getDate() + 7);
      break;
    case "month1":
      base.setDate(base.getDate() + 30);
      break;
    case "month3":
      base.setDate(base.getDate() + 90);
      break;
  }
  return base.toISOString();
}
