import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type LeaveRequest = {
  id: number;
  name: string;
  type: string;
  days: number;
};

export type NewHire = {
  id: number;
  name: string;
  startDate: string;
};

export type SalaryChange = {
  id: number;
  name: string;
  reason: string;
  amount: string;
};

export type ScheduleType = "interview" | "orientation" | "exit";

export type ScheduleItem = {
  time: string;
  title: string;
  type: ScheduleType;
};

export type Announcement = {
  id: number;
  text: string;
  time: string;
};

export type QuickAction = {
  iconName: IconName;
  label: string;
};

export type StatChangeType = "positive" | "negative" | "neutral";

export type StatCard = {
  iconName: IconName;
  label: string;
  value: string;
  subtext?: string;
  change?: string;
  changeType?: StatChangeType;
  isHighlighted?: boolean;
};
