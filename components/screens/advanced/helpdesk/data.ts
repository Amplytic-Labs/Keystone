export type TicketPriority = "high" | "medium" | "low";

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

export type TicketRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  created_by: string;
  assigned_to: string | null;
  subject: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
};

export type OrgUserRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  full_name: string | null;
  email: string | null;
  job_title: string | null;
  department_id: string | null;
  employment_status: string | null;
  reports_to: string | null;
};

export type TicketTab = "my" | "assigned" | "all";

export const TICKET_TABS: { id: TicketTab; label: string }[] = [
  { id: "my", label: "My Tickets" },
  { id: "assigned", label: "Assigned to Me" },
  { id: "all", label: "All" },
];

export type HelpCategory = {
  label: string;
  value: string;
  icon: string;
};

export const CATEGORY_OPTIONS: HelpCategory[] = [
  { label: "IT Support", value: "it", icon: "monitor" },
  { label: "HR Questions", value: "hr", icon: "user" },
  { label: "Payroll", value: "payroll", icon: "dollar-sign" },
  { label: "Facilities", value: "facilities", icon: "briefcase" },
  { label: "Other", value: "other", icon: "more-horizontal" },
];

export const PRIORITY_COLORS: Record<string, { bg: string; border: string; dot: string; label: string }> = {
  high: { bg: "#FEF2F2", border: "#EF4444", dot: "#EF4444", label: "High" },
  medium: { bg: "#FFFBEB", border: "#F59E0B", dot: "#F59E0B", label: "Medium" },
  low: { bg: "#EFF6FF", border: "#3B82F6", dot: "#3B82F6", label: "Low" },
};

export const STATUS_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  open: { bg: "#FEF2F2", color: "#EF4444", label: "Open" },
  in_progress: { bg: "#FFFBEB", color: "#D97706", label: "In Progress" },
  resolved: { bg: "#F0FDF4", color: "#16A34A", label: "Resolved" },
  closed: { bg: "#F4F2EC", color: "#8A8A82", label: "Closed" },
};

export function priorityStyle(priority: string) {
  return PRIORITY_COLORS[priority?.toLowerCase()] || PRIORITY_COLORS.medium;
}

export function statusStyle(status: string) {
  return STATUS_STYLES[status?.toLowerCase()] || STATUS_STYLES.open;
}

export function categoryLabel(value: string): string {
  const found = CATEGORY_OPTIONS.find((c) => c.value === value?.toLowerCase());
  return found?.label || value || "Other";
}

export function categoryIcon(value: string): string {
  const found = CATEGORY_OPTIONS.find((c) => c.value === value?.toLowerCase());
  return found?.icon || "more-horizontal";
}

export type HelpStat = {
  label: string;
  value: string;
  icon: string;
  color: string;
  bgColor: string;
};

export function computeStats(tickets: TicketRow[]): HelpStat[] {
  let open = 0;
  let inProgress = 0;
  let resolvedToday = 0;
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth();
  const year = now.getFullYear();
  for (const t of tickets) {
    const s = t.status?.toLowerCase();
    if (s === "open") open += 1;
    else if (s === "in_progress") inProgress += 1;
    else if (s === "resolved") {
      if (t.resolved_at) {
        try {
          const d = new Date(t.resolved_at);
          if (d.getDate() === day && d.getMonth() === month && d.getFullYear() === year) {
            resolvedToday += 1;
          }
        } catch {}
      }
    }
  }
  return [
    { label: "Open", value: String(open), icon: "alert-circle", color: "#FF5A1F", bgColor: "#FFF5F0" },
    { label: "In Progress", value: String(inProgress), icon: "clock", color: "#F59E0B", bgColor: "#FFFBEB" },
    { label: "Resolved Today", value: String(resolvedToday), icon: "check-circle", color: "#22C55E", bgColor: "#F0FDF4" },
  ];
}

const AVATAR_PALETTE: string[] = [
  "#FF5A1F",
  "#22C55E",
  "#8B5CF6",
  "#3B82F6",
  "#EC4899",
  "#0EA5E9",
  "#F59E0B",
  "#14B8A6",
];

export function colorForUser(id: string): string {
  if (!id) return AVATAR_PALETTE[0];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[h % AVATAR_PALETTE.length];
}

export function initialsFromName(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function timeAgoLabel(iso: string): string {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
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
