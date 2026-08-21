export type AttendanceChartItem = {
  day: string;
  height: number;
  status: "present" | "today" | "absent" | "weekend";
  color: string;
};

export type HistoryItem = {
  date: string;
  status: string;
  checkIn: string;
  hours: string;
  badgeColor: string;
  textColor: string;
  isLate: boolean;
  overtime: string | null;
  note: string;
};

export const CURRENT_MONTH = "March 2026";

export const TODAY_CHECK_IN = "09:02 AM";
export const TODAY_WORK_HOURS = "6h 32m";
export const IS_LATE = true;
export const OVERTIME_HOURS: string | null = null;

export const ATTENDANCE_CHART_DATA: AttendanceChartItem[] = [
  { day: "Mon", height: 95, status: "present", color: "#0E0F0C" },
  { day: "Tue", height: 88, status: "present", color: "#0E0F0C" },
  { day: "Wed", height: 100, status: "today", color: "#FF5A1F" },
  { day: "Thu", height: 92, status: "present", color: "#0E0F0C" },
  { day: "Fri", height: 30, status: "absent", color: "#FF5A1F" },
  { day: "Sat", height: 15, status: "weekend", color: "#EBE8E0" },
  { day: "Sun", height: 12, status: "weekend", color: "#EBE8E0" },
];

export const HISTORY_DATA: HistoryItem[] = [
  {
    date: "Today, Mar 18",
    status: "Present",
    checkIn: "09:02 AM",
    hours: "6h 32m",
    badgeColor: "#FF5A1F",
    textColor: "#FFFFFF",
    isLate: true,
    overtime: null,
    note: "",
  },
  {
    date: "Yesterday, Mar 17",
    status: "Present",
    checkIn: "08:55 AM",
    hours: "8h 45m",
    badgeColor: "#FF5A1F",
    textColor: "#FFFFFF",
    isLate: false,
    overtime: "45m",
    note: "",
  },
  {
    date: "Mar 16",
    status: "Present",
    checkIn: "09:15 AM",
    hours: "8h 30m",
    badgeColor: "#FF5A1F",
    textColor: "#FFFFFF",
    isLate: true,
    overtime: "30m",
    note: "Traffic delay",
  },
  {
    date: "Mar 15",
    status: "Leave (Sick)",
    checkIn: "--",
    hours: "--",
    badgeColor: "#FF5A1F",
    textColor: "#FFFFFF",
    isLate: false,
    overtime: null,
    note: "",
  },
  {
    date: "Mar 14",
    status: "Present",
    checkIn: "08:50 AM",
    hours: "9h 10m",
    badgeColor: "#FF5A1F",
    textColor: "#FFFFFF",
    isLate: false,
    overtime: "1h 10m",
    note: "Project deadline",
  },
  {
    date: "Mar 13",
    status: "Half Day",
    checkIn: "01:00 PM",
    hours: "4h 00m",
    badgeColor: "#8A8A82",
    textColor: "#FFFFFF",
    isLate: false,
    overtime: null,
    note: "Personal errand",
  },
];

export const MONTHLY_STATS = [
  {
    label: "Present Days",
    value: "18",
    unit: "days",
    isAccent: true,
  },
  {
    label: "Absent",
    value: "2",
    unit: "days",
    isAccent: false,
  },
  {
    label: "Leave Taken",
    value: "3",
    unit: "days",
    isAccent: false,
  },
] as const;
