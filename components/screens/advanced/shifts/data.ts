export type ShiftType = "morning" | "afternoon" | "night" | "off";

export type ShiftRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  date: string;
  start_time: string;
  end_time: string;
  shift_type: string;
  department_id: string | null;
  location_id: string | null;
  notes: string | null;
  created_at: string;
};

export type DepartmentRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
  head_user_id: string | null;
  color: string | null;
};

export type LocationRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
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
};

export type ShiftLegendItem = {
  type: string;
  label: string;
  color: string;
  textColor: string;
};

export const SHIFT_LEGEND: ShiftLegendItem[] = [
  { type: "morning", label: "6AM-2PM", color: "#FF5A1F", textColor: "#FFFFFF" },
  { type: "afternoon", label: "2PM-10PM", color: "#FFE4B5", textColor: "#0E0F0C" },
  { type: "night", label: "10PM-6AM", color: "#E8D5FF", textColor: "#0E0F0C" },
  { type: "off", label: "Day Off", color: "#EBE8E0", textColor: "#8A8A82" },
];

export const SHIFT_LABELS: Record<string, string> = {
  morning: "Morning",
  afternoon: "Afternoon",
  night: "Night",
  off: "Off",
};

export function shiftLabel(type: string): string {
  return SHIFT_LABELS[type?.toLowerCase()] || type || "—";
}

export function shiftColor(type: string): string {
  const item = SHIFT_LEGEND.find((l) => l.type === type?.toLowerCase());
  return item?.color || "#EBE8E0";
}

export function shiftBadgeTextColor(type: string): string {
  const item = SHIFT_LEGEND.find((l) => l.type === type?.toLowerCase());
  return item?.textColor || "#0E0F0C";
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

export type DayCell = {
  date: Date;
  label: string;
  dayNumber: number;
  isToday: boolean;
  hasShifts: boolean;
};

export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

export function getWeekCells(startDate: Date, shiftDates: Set<string>): DayCell[] {
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const cells: DayCell[] = [];
  const todayStr = new Date().toISOString().slice(0, 10);
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    cells.push({
      date: d,
      label: dayNames[d.getDay()],
      dayNumber: d.getDate(),
      isToday: iso === todayStr,
      hasShifts: shiftDates.has(iso),
    });
  }
  return cells;
}

export function formatWeekRange(startDate: Date): { rangeLabel: string; subLabel: string } {
  const start = new Date(startDate);
  const end = new Date(startDate);
  end.setDate(start.getDate() + 6);
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const startStr = `${monthNames[start.getMonth()]} ${start.getDate()}`;
  const endStr = `${monthNames[end.getMonth()]} ${end.getDate()}`;
  const year = end.getFullYear();
  const jan1 = new Date(year, 0, 1);
  const dayMs = 86400000;
  const week = Math.ceil(((start.getTime() - jan1.getTime()) / dayMs + jan1.getDay() + 1) / 7);
  return { rangeLabel: `${startStr} – ${endStr}`, subLabel: `Week ${week}, ${year}` };
}

export function shiftTimeDisplay(time: string): string {
  if (!time) return "—";
  if (time.length === 5) return time;
  try {
    const d = new Date(time);
    const h = String(d.getHours()).padStart(2, "0");
    const m = String(d.getMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  } catch {
    return time;
  }
}

export function shiftDateKey(shift: ShiftRow): string {
  if (shift.date) return shift.date.slice(0, 10);
  if (shift.start_time) return shift.start_time.slice(0, 10);
  return "";
}
