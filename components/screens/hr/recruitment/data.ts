export type CandidateStage = "applied" | "screening" | "interviewed" | "offered" | "hired" | "rejected";

export type CandidateSourceType = "linkedin" | "referral" | "website" | "agency" | "direct" | "job_board" | "other";

export type CandidateRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  applied_position: string;
  position_id: string | null;
  source: string;
  current_stage: string;
  applied_at: string;
  created_at: string;
  notes: string | null;
  resume_file_id: string | null;
  hired_at: string | null;
};

export type PositionRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  title: string;
  description: string | null;
  department_id: string | null;
  status: string;
  candidate_count: number;
  created_at: string;
};

export type StageHistoryRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  candidate_id: string;
  from_stage: string;
  to_stage: string;
  changed_by: string;
  notes: string | null;
  created_at: string;
};

export const PIPELINE_STAGES: { key: CandidateStage; label: string }[] = [
  { key: "applied", label: "Applied" },
  { key: "screening", label: "Screening" },
  { key: "interviewed", label: "Interviewed" },
  { key: "offered", label: "Offered" },
  { key: "hired", label: "Hired" },
];

export const STAGE_FILTERS: string[] = [
  "All Candidates",
  "Applied",
  "Screening",
  "Interviewed",
  "Offered",
  "Hired",
  "Rejected",
];

export const SOURCE_OPTIONS: { value: string; label: string }[] = [
  { value: "direct", label: "Direct Application" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "referral", label: "Employee Referral" },
  { value: "agency", label: "Recruiting Agency" },
  { value: "job_board", label: "Job Board" },
  { value: "website", label: "Website" },
  { value: "other", label: "Other" },
];

export const STAGE_LABEL_MAP: Record<string, string> = {
  applied: "Applied",
  screening: "In Screening",
  interviewed: "Interviewed",
  offered: "Offer Sent",
  hired: "Hired",
  rejected: "Rejected",
};

export const STAGE_COLOR_MAP: Record<string, string> = {
  applied: "#059669",
  screening: "#D97706",
  interviewed: "#4F46E5",
  offered: "#65A30D",
  hired: "#16A34A",
  rejected: "#EF4444",
};

export function stageLabel(stage: string): string {
  return STAGE_LABEL_MAP[stage] || stage;
}

export function stageColor(stage: string): string {
  return STAGE_COLOR_MAP[stage] || "#8A8A82";
}

export function sourceLabel(value: string): string {
  const found = SOURCE_OPTIONS.find((s) => s.value === value);
  return found ? found.label : value || "Unknown";
}

export function initialsFromName(name: string): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function appliedAgoLabel(appliedAt: string): string {
  if (!appliedAt) return "";
  const diff = Date.now() - new Date(appliedAt).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function nextStage(currentStage: string): string | null {
  const order: string[] = ["applied", "screening", "interviewed", "offered", "hired"];
  const idx = order.indexOf(currentStage);
  if (idx < 0 || idx >= order.length - 1) return null;
  return order[idx + 1];
}
