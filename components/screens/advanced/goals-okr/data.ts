export type GoalTabId = "personal" | "team" | "company";

export const goalTabs: Array<{ id: GoalTabId; label: string }> = [
  { id: "personal", label: "Personal" },
  { id: "team", label: "Team" },
  { id: "company", label: "Company" },
];

export function categoryForTab(tab: GoalTabId): string {
  if (tab === "personal") return "Individual";
  if (tab === "team") return "Team Goals";
  return "Company OKR";
}

export type Goal = {
  $id: string;
  company_id: string;
  user_id: string;
  title: string;
  description?: string | null;
  category: string;
  status: string;
  progress: number;
  final_rating?: number | null;
  due_date: string;
  created_at: string;
  updated_at: string;
};

export type KeyResult = {
  $id: string;
  company_id: string;
  user_id: string;
  goal_id?: string | null;
  title: string;
  description?: string | null;
  weight: number;
  progress: number;
  rating?: number | null;
  rated_at?: string | null;
  rated_by?: string | null;
  sort_order: number;
};

export function getStatusStyle(status: string): { bg: string; color: string; text: string } {
  if (status === "goals_set") return { bg: "rgba(255,90,31,0.12)", color: "#FF5A1F", text: "In Progress" };
  if (status === "rated") return { bg: "rgba(34,197,94,0.12)", color: "#22C55E", text: "Rated" };
  if (status === "closed") return { bg: "rgba(14,15,12,0.12)", color: "#0E0F0C", text: "Closed" };
  return { bg: "rgba(138,138,130,0.12)", color: "#8A8A82", text: "Pending" };
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
