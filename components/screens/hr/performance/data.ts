export type GoalStatus = "goals_pending" | "goals_set" | "rated" | "closed";

export type ReviewStatus = "scheduled" | "pending" | "completed" | "in_progress";

export type PerformanceCycleRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
  avg_progress: number | null;
  created_at: string;
};

export type GoalRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  cycle_id: string | null;
  title: string;
  description: string | null;
  category: string;
  progress: number;
  status: string;
  due_date: string | null;
  final_rating: number | null;
  created_at: string;
  updated_at: string;
};

export type KeyResultRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  goal_id: string;
  user_id: string;
  title: string;
  description: string | null;
  weight: number;
  progress: number;
  rating: number | null;
  rated_at: string | null;
  rated_by: string | null;
  sort_order: number;
  created_at: string;
};

export type ReviewRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  cycle_id: string | null;
  user_id: string;
  reviewer_id: string;
  type: string;
  status: string;
  rating: number | null;
  feedback: string | null;
  last_review_date: string | null;
  next_review_date: string | null;
  created_at: string;
};

export type UserProfileRow = {
  $id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  reports_to: string | null;
  employment_status: string;
  company_id: string;
};

export const STATUS_CONFIG: Record<string, { bg: string; color: string; text: string }> = {
  goals_pending: { bg: "rgba(138, 138, 130, 0.12)", color: "#8A8A82", text: "Pending" },
  goals_set: { bg: "rgba(255, 90, 31, 0.12)", color: "#FF5A1F", text: "In Progress" },
  rated: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Rated" },
  closed: { bg: "rgba(14, 15, 12, 0.12)", color: "#0E0F0C", text: "Closed" },
  scheduled: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Scheduled" },
  pending: { bg: "rgba(138, 138, 130, 0.12)", color: "#8A8A82", text: "Pending" },
  in_progress: { bg: "rgba(255, 90, 31, 0.12)", color: "#FF5A1F", text: "In Progress" },
  completed: { bg: "rgba(34, 197, 94, 0.12)", color: "#22C55E", text: "Done" },
};

export const REVIEW_TYPES: { value: string; label: string }[] = [
  { value: "self", label: "Self" },
  { value: "peer", label: "Peer" },
  { value: "manager", label: "Manager" },
  { value: "360", label: "360" },
];

export function statusLabel(status: string): string {
  return STATUS_CONFIG[status]?.text || status;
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

export function computeWeightedFinalRating(krs: KeyResultRow[]): number | null {
  const rated = krs.filter((k) => k.rating !== null && k.rating !== undefined);
  if (rated.length === 0 || rated.length < krs.length) return null;
  const totalWeight = krs.reduce((sum, k) => sum + (k.weight || 0), 0);
  if (totalWeight === 0) return null;
  const weighted = krs.reduce((sum, k) => sum + (k.rating || 0) * (k.weight || 0), 0);
  return Number((weighted / totalWeight).toFixed(2));
}
