import type { Benefit, Dependent, UpcomingDate } from "./types";

export const BENEFITS: Benefit[] = [
  {
    id: 1,
    name: "Health Insurance",
    iconName: "activity",
    plan: "PPO Platinum",
    status: "Enrolled",
    cost: "$180/mo",
    statusColor: "#22C55E",
  },
  {
    id: 2,
    name: "Dental Coverage",
    iconName: "heart",
    plan: "Comprehensive",
    status: "Enrolled",
    cost: "$25/mo",
    statusColor: "#22C55E",
  },
  {
    id: 3,
    name: "Vision Plan",
    iconName: "shield",
    plan: "Basic Vision",
    status: "Enrolled",
    cost: "$12/mo",
    statusColor: "#22C55E",
  },
  {
    id: 4,
    name: "401(k) Retirement",
    iconName: "briefcase",
    plan: "6% match",
    status: "Enrolled",
    cost: "$500/mo",
    statusColor: "#22C55E",
  },
  {
    id: 5,
    name: "Life Insurance",
    iconName: "umbrella",
    plan: "2x Salary",
    status: "Enrolled",
    cost: "$15/mo",
    statusColor: "#22C55E",
  },
  {
    id: 6,
    name: "PTO/Leave",
    iconName: "map",
    plan: "25 days/year",
    status: "Auto-enrolled",
    cost: "$0",
    statusColor: "#8A8A82",
  },
];

export const DEPENDENTS: Dependent[] = [
  { id: 1, name: "Emma Rivera", relationship: "Spouse", initials: "ER" },
  { id: 2, name: "Noah Rivera", relationship: "Child", initials: "NR" },
];

export const UPCOMING_DATES: UpcomingDate[] = [
  { id: 1, event: "Benefits Enrollment Deadline", date: "Nov 30, 2025", isUrgent: true },
  { id: 2, event: "Next PTO Accrual", date: "Apr 1, 2025", isUrgent: false },
];
