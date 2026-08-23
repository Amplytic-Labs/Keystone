export type Metric = {
  id: string;
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  iconName: "users" | "trending-down" | "calendar" | "dollar-sign";
  iconBg: string;
  iconColor: string;
};

export type DepartmentStat = {
  name: string;
  count: number;
  percentage: number;
  color: string;
  bgColor?: string;
};

export type AttendancePoint = {
  month: string;
  rate: number;
};

export const PERIODS: string[] = [
  "This Week",
  "This Month",
  "This Quarter",
  "This Year",
];

export const METRICS: Metric[] = [
  {
    id: "headcount",
    label: "Total Headcount",
    value: "248",
    change: "+12 this month",
    isPositive: true,
    iconName: "users",
    iconBg: "#F4F2EC",
    iconColor: "#0E0F0C",
  },
  {
    id: "attrition",
    label: "Attrition Rate",
    value: "3.2%",
    change: "-0.8% from last quarter",
    isPositive: true,
    iconName: "trending-down",
    iconBg: "#FFF0E8",
    iconColor: "#FF5A1F",
  },
  {
    id: "attendance",
    label: "Avg Attendance",
    value: "94.2%",
    change: "+2.1%",
    isPositive: true,
    iconName: "calendar",
    iconBg: "#FF5A1F",
    iconColor: "#FFFFFF",
  },
  {
    id: "cost",
    label: "Cost/Employee",
    value: "$8,450",
    change: "+$320",
    isPositive: false,
    iconName: "dollar-sign",
    iconBg: "#F4F2EC",
    iconColor: "#0E0F0C",
  },
];

export const DEPARTMENTS: DepartmentStat[] = [
  { name: "Engineering", count: 68, percentage: 65, color: "#0E0F0C" },
  { name: "Design", count: 24, percentage: 23, color: "#FF5A1F" },
  { name: "Marketing", count: 32, percentage: 31, color: "#FF5A1F" },
  { name: "Sales", count: 45, percentage: 43, color: "#0E0F0C" },
  { name: "HR", count: 18, percentage: 17, color: "#8A8A82" },
  {
    name: "Finance",
    count: 22,
    percentage: 21,
    color: "#0E0F0C",
    bgColor: "#F4F2EC",
  },
  { name: "Operations", count: 39, percentage: 38, color: "#0E0F0C" },
];

export const ATTENDANCE_TREND: AttendancePoint[] = [
  { month: "Oct", rate: 91 },
  { month: "Nov", rate: 93 },
  { month: "Dec", rate: 88 },
  { month: "Jan", rate: 95 },
  { month: "Feb", rate: 94 },
  { month: "Mar", rate: 94 },
];

export const CHART_WIDTH = 294;
export const CHART_HEIGHT = 80;
export const CHART_PADDING = 10;
export const MIN_RATE = 85;
export const MAX_RATE = 100;

export const scaleY = (rate: number) =>
  CHART_HEIGHT -
  CHART_PADDING -
  ((rate - MIN_RATE) / (MAX_RATE - MIN_RATE)) *
    (CHART_HEIGHT - CHART_PADDING * 2);

export const scaleStepX = () =>
  (CHART_WIDTH - CHART_PADDING * 2) / (ATTENDANCE_TREND.length - 1);
