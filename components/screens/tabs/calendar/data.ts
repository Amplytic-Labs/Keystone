export type LeaveBalance = {
  id: string;
  label: string;
  used: number;
  total: number;
  color: string;
};

export type LeaveStatus = "approved" | "pending" | "rejected";

export type LeaveRequest = {
  id: number;
  type: string;
  dates: string;
  status: LeaveStatus;
  days: number;
  appliedOn: string;
};

export type TeamMember = {
  id: number;
  name: string;
  type: string;
  dates: string;
  avatar: string;
  color: string;
};

export type Holiday = {
  name: string;
  date: string;
  day: string;
};

export type PendingApproval = {
  id: number;
  name: string;
  type: string;
  dates: string;
  days: number;
  avatar: string;
  color: string;
};

export type TeamStat = {
  label: string;
  value: string;
  color: string;
};

export type CalendarDay = {
  day: string;
  isCurrentMonth: boolean;
  hasEvent?: boolean;
  isToday?: boolean;
};

export type LeaveTab = "myleave" | "calendar" | "team";

export const LEAVE_BALANCES: LeaveBalance[] = [
  { id: "casual", label: "Casual", used: 3.5, total: 12, color: "#FF5A1F" },
  { id: "sick", label: "Sick", used: 0, total: 10, color: "#6366F1" },
  { id: "earned", label: "Earned", used: 5, total: 20, color: "#0E0F0C" },
  { id: "maternity", label: "Maternity", used: 0, total: 90, color: "#8B5CF6" },
];

export const MY_REQUESTS: LeaveRequest[] = [
  {
    id: 1,
    type: "Casual Leave",
    dates: "Mar 20 - 22, 2026",
    status: "approved",
    days: 3,
    appliedOn: "Mar 15",
  },
  {
    id: 2,
    type: "Sick Leave",
    dates: "Mar 10, 2026",
    status: "approved",
    days: 1,
    appliedOn: "Mar 9",
  },
  {
    id: 3,
    type: "Earned Leave",
    dates: "Apr 2 - 8, 2026",
    status: "pending",
    days: 7,
    appliedOn: "Mar 18",
  },
];

export const TEAM_AWAY: TeamMember[] = [
  { id: 1, name: "Sarah Chen", type: "Vacation", dates: "Mar 15-20", avatar: "SC", color: "#22C55E" },
  { id: 2, name: "Marcus Johnson", type: "Sick", dates: "Mar 14", avatar: "MJ", color: "#6366F1" },
  { id: 3, name: "Emily Rodriguez", type: "Personal", dates: "Mar 18-19", avatar: "ER", color: "#FF5A1F" },
  { id: 4, name: "Alex Kim", type: "Remote", dates: "Mar 17-21", avatar: "AK", color: "#FF5A1F" },
];

export const UPCOMING_HOLIDAYS: Holiday[] = [
  { name: "St. Patrick's Day", date: "Mar 17", day: "Mon" },
  { name: "Good Friday", date: "Apr 18", day: "Fri" },
  { name: "Memorial Day", date: "May 26", day: "Mon" },
];

export const PENDING_APPROVALS: PendingApproval[] = [
  { id: 101, name: "John Smith", type: "Sick Leave", dates: "Mar 19-20", days: 2, avatar: "JS", color: "#6366F1" },
  { id: 102, name: "Lisa Wang", type: "Personal", dates: "Mar 21", days: 1, avatar: "LW", color: "#8B5CF6" },
  { id: 103, name: "David Brown", type: "Vacation", dates: "Mar 23-27", days: 5, avatar: "DB", color: "#22C55E" },
];

export const TEAM_STATS: TeamStat[] = [
  { label: "On Leave Today", value: "2", color: "#FF5A1F" },
  { label: "This Week", value: "4", color: "#0E0F0C" },
  { label: "Pending Approvals", value: "3", color: "#F59E0B" },
  { label: "Approved This Month", value: "12", color: "#22C55E" },
];

export const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export const LEAVE_TYPES = [
  "Casual Leave",
  "Sick Leave",
  "Earned Leave",
  "Maternity Leave",
  "Paternity Leave",
  "Unpaid Leave",
] as const;

export const generateCalendarDays = (): CalendarDay[] => {
  const days: CalendarDay[] = [];
  for (let i = 0; i < 6; i++) {
    days.push({ day: "", isCurrentMonth: false });
  }
  for (let i = 1; i <= 31; i++) {
    const hasEvent = [5, 12, 15, 18, 25].includes(i);
    const isToday = i === 18;
    days.push({ day: i.toString(), isCurrentMonth: true, hasEvent, isToday });
  }
  for (let i = 1; i <= 4; i++) {
    days.push({ day: i.toString(), isCurrentMonth: false });
  }
  return days;
};
