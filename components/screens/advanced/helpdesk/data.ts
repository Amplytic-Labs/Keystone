export type TicketPriority = "high" | "medium" | "low";

export type TicketStatus = "Open" | "In Progress" | "Resolved" | "Closed";

export type Ticket = {
  id: string;
  subject: string;
  category: string;
  priority: TicketPriority;
  status: TicketStatus;
  timeAgo: string;
  assignee: { initials: string; bgColor: string };
};

export type HelpStat = {
  label: string;
  value: string;
  icon: string;
  color: string;
  bgColor: string;
};

export const tickets: Ticket[] = [
  {
    id: "TK-1024",
    subject: "Cannot access VPN",
    category: "IT",
    priority: "high",
    status: "Open",
    timeAgo: "2h ago",
    assignee: { initials: "JD", bgColor: "#FF5A1F" },
  },
  {
    id: "TK-1023",
    subject: "Salary discrepancy question",
    category: "Payroll",
    priority: "medium",
    status: "In Progress",
    timeAgo: "5h ago",
    assignee: { initials: "MK", bgColor: "#FF5A1F" },
  },
  {
    id: "TK-1022",
    subject: "Need new monitor",
    category: "Facilities",
    priority: "low",
    status: "Open",
    timeAgo: "1d ago",
    assignee: { initials: "AS", bgColor: "#22C55E" },
  },
  {
    id: "TK-1021",
    subject: "Leave balance inquiry",
    category: "HR",
    priority: "medium",
    status: "Resolved",
    timeAgo: "1d ago",
    assignee: { initials: "LR", bgColor: "#8B5CF6" },
  },
  {
    id: "TK-1020",
    subject: "Email signature update",
    category: "IT",
    priority: "low",
    status: "In Progress",
    timeAgo: "2d ago",
    assignee: { initials: "TC", bgColor: "#0EA5E9" },
  },
  {
    id: "TK-1019",
    subject: "Benefits enrollment help",
    category: "HR",
    priority: "medium",
    status: "Open",
    timeAgo: "3d ago",
    assignee: { initials: "SK", bgColor: "#F59E0B" },
  },
];

export const statsData: HelpStat[] = [
  { label: "Open", value: "12", icon: "alert-circle", color: "#FF5A1F", bgColor: "#FFF5F0" },
  { label: "In Progress", value: "8", icon: "clock", color: "#F59E0B", bgColor: "#FFFBEB" },
  { label: "Resolved Today", value: "5", icon: "check-circle", color: "#22C55E", bgColor: "#F0FDF4" },
  { label: "Avg Response", value: "2.4h", icon: "headphones", color: "#8B5CF6", bgColor: "#F5F3FF" },
];

export type HelpCategory = {
  label: string;
  icon: string;
};

export const categories: HelpCategory[] = [
  { label: "IT Support", icon: "monitor" },
  { label: "HR Questions", icon: "user" },
  { label: "Payroll", icon: "dollar-sign" },
  { label: "Facilities", icon: "briefcase" },
  { label: "Other", icon: "more-horizontal" },
];

export const filterOptions = ["All", "IT", "HR", "Facilities", "Payroll"];

export const priorityColors: Record<TicketPriority, { bg: string; border: string; dot: string }> = {
  high: { bg: "#FEF2F2", border: "#EF4444", dot: "#EF4444" },
  medium: { bg: "#FFFBEB", border: "#F59E0B", dot: "#F59E0B" },
  low: { bg: "#EFF6FF", border: "#3B82F6", dot: "#3B82F6" },
};

export const statusStyles: Record<TicketStatus, { bg: string; color: string }> = {
  Open: { bg: "#FEF2F2", color: "#EF4444" },
  "In Progress": { bg: "#FFFBEB", color: "#D97706" },
  Resolved: { bg: "#F0FDF4", color: "#16A34A" },
  Closed: { bg: "#F4F2EC", color: "#8A8A82" },
};

export const getAvatarTextColor = (bg: string): string => {
  if (bg === "#FF5A1F" || bg === "#22C55E") return "#FFFFFF";
  return "#0E0F0C";
};
