import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type UserProfileRow = {
  $id: string;
  full_name: string;
  email: string;
  job_title: string | null;
  department_id: string | null;
  employment_status: string;
  company_id: string;
  join_date: string | null;
  exit_date: string | null;
};

export type DepartmentRow = {
  $id: string;
  name: string;
  company_id: string;
};

export type AttendanceRecordRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  date: string;
  status: string;
  check_in_time: string | null;
  check_out_time: string | null;
  is_late: boolean;
  late_minutes: number | null;
  work_hours: number | null;
  overtime_hours: number | null;
  created_at: string;
  updated_at: string;
};

export type LeaveRequestRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  start_date: string;
  end_date: string;
  status: string;
  total_days: number;
  is_half_day: boolean;
  reason: string | null;
  leave_type_id: string | null;
  created_at: string;
};

export type PayrollRunRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  pay_period_start: string;
  pay_period_end: string;
  pay_date: string;
  status: string;
  total_employees: number;
  total_gross: number;
  total_net: number;
  currency: string | null;
  initiated_by: string;
  completed_at: string | null;
  created_at: string;
};

export type PayslipRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  payroll_run_id: string | null;
  pay_period_start: string;
  pay_period_end: string;
  pay_date: string;
  gross_pay: number;
  total_earnings: number;
  total_deductions: number;
  net_pay: number;
  lop_amount: number;
  breakdown_json: string;
  pdf_file_id: string | null;
  status: string;
  created_at: string;
}

export type Metric = {
  id: string;
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  iconName: IconName;
  iconBg: string;
  iconColor: string;
};

export type DepartmentStat = {
  name: string;
  count: number;
  percentage: number;
  color: string;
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

export function periodRange(period: string): { start: string; end: string } {
  const now = new Date();
  const start = new Date(now);
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  switch (period) {
    case "This Week": {
      const day = start.getDay();
      start.setDate(start.getDate() - day);
      start.setHours(0, 0, 0, 0);
      return { start: start.toISOString(), end: end.toISOString() };
    }
    case "This Month": {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return { start: start.toISOString(), end: end.toISOString() };
    }
    case "This Quarter": {
      const month = start.getMonth();
      start.setMonth(Math.floor(month / 3) * 3);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return { start: start.toISOString(), end: end.toISOString() };
    }
    case "This Year":
    default: {
      start.setMonth(0);
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      return { start: start.toISOString(), end: end.toISOString() };
    }
  }
}

export const DEPARTMENT_PALETTE: string[] = [
  "#0E0F0C",
  "#FF5A1F",
  "#22C55E",
  "#6366F1",
  "#F59E0B",
  "#8B5CF6",
  "#0EA5E9",
  "#EF4444",
];

export function currencySymbol(currency: string | null): string {
  switch ((currency || "").toUpperCase()) {
    case "USD":
      return "$";
    case "EUR":
      return "€";
    case "GBP":
      return "£";
    case "INR":
      return "₹";
    case "AED":
      return "د.إ";
    default:
      return currency ? `${currency} ` : "$";
  }
}

export function formatMoney(value: number, currency: string | null): string {
  const sym = currencySymbol(currency);
  return `${sym}${(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function monthLabel(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString("en-US", { month: "short" });
  } catch {
    return "";
  }
}
