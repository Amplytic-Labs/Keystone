import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type BenefitStatus = "Enrolled" | "Auto-enrolled";

export type Benefit = {
  id: number;
  name: string;
  iconName: IconName;
  plan: string;
  status: BenefitStatus;
  cost: string;
  statusColor: string;
};

export type Dependent = {
  id: number;
  name: string;
  relationship: string;
  initials: string;
};

export type UpcomingDate = {
  id: number;
  event: string;
  date: string;
  isUrgent: boolean;
};
