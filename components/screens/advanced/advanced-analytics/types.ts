import type { ComponentProps } from "react";
import Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type MetricCardData = {
  id: string;
  label: string;
  value: string;
  change: string;
  isPositive: boolean;
  iconName: IconName;
  iconBg: string;
  iconColor: string;
};

export type HeatmapCell = {
  department: string;
  role: string;
  riskScore: number;
  headcount: number;
};

export type DiversitySegment = {
  label: string;
  value: number;
  percentage: number;
  color: string;
};

export type DiversityData = {
  category: string;
  segments: DiversitySegment[];
};

export type TrendPoint = {
  month: string;
  value: number;
  secondary?: number;
};

export type RiskLevel = "critical" | "high" | "medium";

export type AtRiskEmployee = {
  id: number;
  name: string;
  role: string;
  department: string;
  riskScore: number;
  riskLevel: RiskLevel;
  tenureMonths: number;
  lastReview: string;
  keyFactors: string[];
};

export type DepartmentEngagement = {
  name: string;
  engagement: number;
  satisfaction: number;
  eNPS: number;
  color: string;
};

export type TimePeriod = {
  value: string;
  label: string;
};
