import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

type IconName = ComponentProps<typeof Feather>["name"];

export type EmployeeProfile = {
  name: string;
  initials: string;
  greeting: string;
  subtitle: string;
};

export type QuickStat = {
  id: number;
  iconName: IconName;
  value: string;
  label: string;
  color: string;
};

export type AttendanceDay = {
  day: string;
  percentage: number;
  isToday: boolean;
  isFuture: boolean;
};

export type LeaveBalance = {
  type: string;
  used: number;
  total: number;
  color: string;
};

export type Payslip = {
  id: number;
  month: string;
  amount: string;
};

export type QuickAction = {
  id: number;
  label: string;
  iconName: IconName;
  bgColor: string;
  isAccent: boolean;
};

export const EMPLOYEE_PROFILE: EmployeeProfile = {
  name: "James",
  initials: "JD",
  greeting: "Hey, James",
  subtitle: "Here's your overview",
};

export const QUICK_STATS: QuickStat[] = [
  { id: 1, iconName: "check-square", value: "18/22", label: "Days Present", color: "#0E0F0C" },
  { id: 2, iconName: "clock", value: "156h", label: "This Month", color: "#0E0F0C" },
  { id: 3, iconName: "send", value: "12 days", label: "Leave Left", color: "#FF5A1F" },
];

export const ATTENDANCE_DATA: AttendanceDay[] = [
  { day: "Mon", percentage: 95, isToday: false, isFuture: false },
  { day: "Tue", percentage: 88, isToday: false, isFuture: false },
  { day: "Wed", percentage: 100, isToday: true, isFuture: false },
  { day: "Thu", percentage: 45, isToday: false, isFuture: false },
  { day: "Fri", percentage: 0, isToday: false, isFuture: true },
];

export const LEAVE_BALANCES: LeaveBalance[] = [
  { type: "Casual", used: 5, total: 15, color: "#FF5A1F" },
  { type: "Sick", used: 2, total: 10, color: "#FF5A1F" },
  { type: "Paid", used: 18, total: 21, color: "#0E0F0C" },
];

export const RECENT_PAYSLIPS: Payslip[] = [
  { id: 1, month: "March 2026", amount: "$8,450.00" },
  { id: 2, month: "February 2026", amount: "$8,200.00" },
  { id: 3, month: "January 2026", amount: "$7,950.00" },
];

export const QUICK_ACTIONS: QuickAction[] = [
  { id: 1, label: "Request Leave", iconName: "plus-circle", bgColor: "#EBE8E0", isAccent: false },
  { id: 2, label: "Update Info", iconName: "settings", bgColor: "#EBE8E0", isAccent: false },
  { id: 3, label: "My Documents", iconName: "file-text", bgColor: "#EBE8E0", isAccent: false },
  { id: 4, label: "Team Directory", iconName: "users", bgColor: "#FF5A1F", isAccent: true },
];
