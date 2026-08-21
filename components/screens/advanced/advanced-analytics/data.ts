import type {
  MetricCardData,
  HeatmapCell,
  DiversityData,
  TrendPoint,
  AtRiskEmployee,
  DepartmentEngagement,
  TimePeriod,
} from "./types";

export const TIME_PERIODS: TimePeriod[] = [
  { value: "6m", label: "6 Months" },
  { value: "12m", label: "12 Months" },
  { value: "ytd", label: "YTD" },
  { value: "all", label: "All Time" },
];

export const KEY_METRICS: MetricCardData[] = [
  {
    id: "headcount",
    label: "Total Headcount",
    value: "1,247",
    change: "+8.3% YoY",
    isPositive: true,
    iconName: "users",
    iconBg: "#0E0F0C",
    iconColor: "#FFFFFF",
  },
  {
    id: "turnover",
    label: "Turnover Rate",
    value: "12.4%",
    change: "-2.1% vs last year",
    isPositive: true,
    iconName: "trending-down",
    iconBg: "#FFF0E8",
    iconColor: "#FF5A1F",
  },
  {
    id: "costPerHire",
    label: "Cost per Hire",
    value: "$4,280",
    change: "-$520 avg",
    isPositive: true,
    iconName: "dollar-sign",
    iconBg: "#F4F2EC",
    iconColor: "#0E0F0C",
  },
  {
    id: "timeToFill",
    label: "Time to Fill",
    value: "28 days",
    change: "-5 days avg",
    isPositive: true,
    iconName: "clock",
    iconBg: "#FF5A1F",
    iconColor: "#FFFFFF",
  },
];

export const ATTRITION_HEATMAP: HeatmapCell[] = [
  { department: "Engineering", role: "Senior Dev", riskScore: 22, headcount: 45 },
  { department: "Engineering", role: "Junior Dev", riskScore: 35, headcount: 32 },
  { department: "Engineering", role: "Tech Lead", riskScore: 15, headcount: 12 },
  { department: "Engineering", role: "DevOps", riskScore: 28, headcount: 18 },
  { department: "Sales", role: "Account Exec", riskScore: 42, headcount: 38 },
  { department: "Sales", role: "SDR", riskScore: 55, headcount: 24 },
  { department: "Sales", role: "Sales Manager", riskScore: 18, headcount: 8 },
  { department: "Marketing", role: "Content Lead", riskScore: 20, headcount: 10 },
  { department: "Marketing", role: "Growth Specialist", riskScore: 32, headcount: 16 },
  { department: "Marketing", role: "Brand Designer", riskScore: 25, headcount: 14 },
  { department: "HR", role: "HRBP", riskScore: 12, headcount: 8 },
  { department: "HR", role: "Recruiter", riskScore: 30, headcount: 12 },
  { department: "Finance", role: "Financial Analyst", riskScore: 18, headcount: 15 },
  { department: "Finance", role: "Accountant", riskScore: 14, headcount: 10 },
  { department: "Operations", role: "Ops Manager", riskScore: 16, headcount: 9 },
  { department: "Operations", role: "Coordinator", riskScore: 28, headcount: 18 },
];

export const DIVERSITY_METRICS: DiversityData[] = [
  {
    category: "Gender Distribution",
    segments: [
      { label: "Female", value: 512, percentage: 41, color: "#FF5A1F" },
      { label: "Male", value: 698, percentage: 56, color: "#0E0F0C" },
      { label: "Non-binary", value: 37, percentage: 3, color: "#8A8A82" },
    ],
  },
  {
    category: "Age Groups",
    segments: [
      { label: "22-29", value: 349, percentage: 28, color: "#FF5A1F" },
      { label: "30-39", value: 498, percentage: 40, color: "#0E0F0C" },
      { label: "40-49", value: 274, percentage: 22, color: "#8A8A82" },
      { label: "50+", value: 126, percentage: 10, color: "#D4D1C8" },
    ],
  },
  {
    category: "Ethnicity",
    segments: [
      { label: "White", value: 523, percentage: 42, color: "#0E0F0C" },
      { label: "Asian", value: 324, percentage: 26, color: "#FF5A1F" },
      { label: "Black", value: 187, percentage: 15, color: "#8A8A82" },
      { label: "Hispanic", value: 149, percentage: 12, color: "#D4D1C8" },
      { label: "Other", value: 64, percentage: 5, color: "#EBE8E0" },
    ],
  },
];

export const HIRING_TREND: TrendPoint[] = [
  { month: "Jan", value: 18, secondary: 12 },
  { month: "Feb", value: 24, secondary: 15 },
  { month: "Mar", value: 31, secondary: 18 },
  { month: "Apr", value: 22, secondary: 14 },
  { month: "May", value: 28, secondary: 20 },
  { month: "Jun", value: 35, secondary: 22 },
  { month: "Jul", value: 42, secondary: 25 },
  { month: "Aug", value: 38, secondary: 21 },
  { month: "Sep", value: 29, secondary: 17 },
  { month: "Oct", value: 33, secondary: 19 },
  { month: "Nov", value: 26, secondary: 14 },
  { month: "Dec", value: 20, secondary: 11 },
];

export const ATTRITION_TREND: TrendPoint[] = [
  { month: "Jan", value: 8 },
  { month: "Feb", value: 11 },
  { month: "Mar", value: 9 },
  { month: "Apr", value: 14 },
  { month: "May", value: 12 },
  { month: "Jun", value: 16 },
  { month: "Jul", value: 13 },
  { month: "Aug", value: 10 },
  { month: "Sep", value: 15 },
  { month: "Oct", value: 11 },
  { month: "Nov", value: 9 },
  { month: "Dec", value: 7 },
];

export const TOP_RISK_EMPLOYEES: AtRiskEmployee[] = [
  {
    id: 1,
    name: "Sarah Chen",
    role: "Senior SDR",
    department: "Sales",
    riskScore: 87,
    riskLevel: "critical",
    tenureMonths: 18,
    lastReview: "2024-09-15",
    keyFactors: ["High workload", "Below-market comp", "No promotion path"],
  },
  {
    id: 2,
    name: "Marcus Johnson",
    role: "Full Stack Developer",
    department: "Engineering",
    riskScore: 82,
    riskLevel: "critical",
    tenureMonths: 24,
    lastReview: "2024-08-20",
    keyFactors: ["Burnout indicators", "Competitor interest", "Limited growth"],
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    role: "Growth Specialist",
    department: "Marketing",
    riskScore: 76,
    riskLevel: "high",
    tenureMonths: 14,
    lastReview: "2024-10-01",
    keyFactors: ["Remote work request denied", "Commute issues"],
  },
  {
    id: 4,
    name: "David Kim",
    role: "Junior Developer",
    department: "Engineering",
    riskScore: 71,
    riskLevel: "high",
    tenureMonths: 8,
    lastReview: "2024-11-05",
    keyFactors: ["Onboarding gaps", "Mentorship lacking"],
  },
  {
    id: 5,
    name: "Amanda Foster",
    role: "Account Executive",
    department: "Sales",
    riskScore: 68,
    riskLevel: "high",
    tenureMonths: 30,
    lastReview: "2024-07-12",
    keyFactors: ["Quota pressure", "Work-life balance"],
  },
];

export const DEPARTMENT_ENGAGEMENT: DepartmentEngagement[] = [
  { name: "Engineering", engagement: 78, satisfaction: 82, eNPS: 42, color: "#0E0F0C" },
  { name: "Product", engagement: 85, satisfaction: 88, eNPS: 58, color: "#FF5A1F" },
  { name: "Design", engagement: 82, satisfaction: 85, eNPS: 51, color: "#8A8A82" },
  { name: "Marketing", engagement: 74, satisfaction: 76, eNPS: 35, color: "#D4D1C8" },
  { name: "Sales", engagement: 65, satisfaction: 62, eNPS: 18, color: "#FF5A1F" },
  { name: "HR", engagement: 88, satisfaction: 90, eNPS: 65, color: "#0E0F0C" },
];
