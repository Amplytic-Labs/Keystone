import type {
  Announcement,
  LeaveRequest,
  NewHire,
  QuickAction,
  SalaryChange,
  ScheduleItem,
  StatCard,
} from "./types";

export const GREETING_NAME = "Jennifer";
export const WORKPLACE_NAME = "Keystone HQ";

export const STATS: StatCard[] = [
  {
    iconName: "users",
    label: "Total Employees",
    value: "47",
    change: "+3 this month",
    changeType: "positive",
  },
  {
    iconName: "user-check",
    label: "Attendance Today",
    value: "43/47",
    subtext: "91% · 2 leave, 2 absent",
  },
  {
    iconName: "briefcase",
    label: "Open Positions",
    value: "6",
    subtext: "3 interviews this week",
  },
  {
    iconName: "clock",
    label: "Pending Approvals",
    value: "12",
    subtext: "5 urgent",
    isHighlighted: true,
  },
];

export const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 1, name: "Sarah Kim", type: "Sick Leave", days: 2 },
  { id: 2, name: "Marcus Chen", type: "Vacation", days: 5 },
  { id: 3, name: "David Park", type: "Personal", days: 1 },
];

export const NEW_HIRES: NewHire[] = [
  { id: 1, name: "Alex Thompson", startDate: "Monday" },
  { id: 2, name: "Priya Patel", startDate: "Wednesday" },
];

export const SALARY_CHANGES: SalaryChange[] = [
  {
    id: 1,
    name: "James Wilson",
    reason: "Promotion to Sr. Developer",
    amount: "+$10K",
  },
  {
    id: 2,
    name: "Lisa Wang",
    reason: "Annual adjustment",
    amount: "+$3K",
  },
];

export const SCHEDULE_ITEMS: ScheduleItem[] = [
  {
    time: "10:00 AM",
    title: "Interview: Backend Developer candidate",
    type: "interview",
  },
  {
    time: "2:00 PM",
    title: "New Hire Orientation: Alex T.",
    type: "orientation",
  },
  {
    time: "4:30 PM",
    title: "Exit Interview: Michael S.",
    type: "exit",
  },
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 1,
    text: "Q2 All-hands meeting scheduled for April 15th at 10 AM",
    time: "2 hours ago",
  },
  {
    id: 2,
    text: "New remote work policy effective next month",
    time: "Yesterday",
  },
  {
    id: 3,
    text: "Office will be closed on April 18th for company retreat",
    time: "2 days ago",
  },
];

export const QUICK_ACTIONS: QuickAction[] = [
  { iconName: "plus", label: "Add Employee" },
  { iconName: "dollar-sign", label: "Run Payroll" },
  { iconName: "bar-chart-2", label: "Generate Reports" },
  { iconName: "mail", label: "Send Invites" },
  { iconName: "upload", label: "Import Data" },
  { iconName: "settings", label: "Settings" },
];

export const EXPIRING_DOCUMENTS = [
  {
    color: "#F59E0B",
    text: "3 work permits expiring in 30 days",
  },
  {
    color: "#EF4444",
    text: "1 certification expired",
  },
];

export const ONBOARDING_PROGRESS = 60;

export const SCHEDULE_TYPE_META: Record<
  ScheduleItem["type"],
  { label: string; bg: string; text: string }
> = {
  interview: {
    label: "Interview",
    bg: "rgba(168, 85, 247, 0.10)",
    text: "#7E22CE",
  },
  orientation: {
    label: "Orientation",
    bg: "rgba(59, 130, 246, 0.10)",
    text: "#1D4ED8",
  },
  exit: {
    label: "Exit Interview",
    bg: "rgba(255, 90, 31, 0.10)",
    text: "#FF5A1F",
  },
};
