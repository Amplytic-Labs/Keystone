import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

type IconName = ComponentProps<typeof Feather>["name"];

export type TimeOffType = {
  id: string;
  label: string;
  color: string;
  iconName: IconName;
  remaining: number;
};

export type TeamTimeOff = {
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

export type CalendarDay = {
  day: string;
  isCurrentMonth: boolean;
  hasEvent?: boolean;
  isToday?: boolean;
};

export const TIME_OFF_TYPES: TimeOffType[] = [
  { id: "vacation", label: "Vacation", color: "#22C55E", iconName: "send", remaining: 12 },
  { id: "personal", label: "Personal", color: "#FF5A1F", iconName: "heart", remaining: 3 },
  { id: "sick", label: "Sick Leave", color: "#6366F1", iconName: "coffee", remaining: 10 },
  { id: "remote", label: "Remote Work", color: "#FF5A1F", iconName: "briefcase", remaining: -1 },
];

export const TEAM_TIME_OFF: TeamTimeOff[] = [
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

export const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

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
];

const EVENT_DAYS = [5, 12, 15, 18, 25];
const TODAY_DAY = 14;

export const generateCalendarDays = (): CalendarDay[] => {
  const days: CalendarDay[] = [];
  for (let i = 0; i < 6; i++) {
    days.push({ day: "", isCurrentMonth: false });
  }
  for (let i = 1; i <= 31; i++) {
    const hasEvent = EVENT_DAYS.includes(i);
    const isToday = i === TODAY_DAY;
    days.push({ day: i.toString(), isCurrentMonth: true, hasEvent, isToday });
  }
  for (let i = 1; i <= 4; i++) {
    days.push({ day: i.toString(), isCurrentMonth: false });
  }
  return days;
};
