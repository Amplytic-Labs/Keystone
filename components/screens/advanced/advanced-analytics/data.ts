import type {
  MetricCardData,
  HeatmapCell,
  DiversityData,
  TrendPoint,
  AtRiskEmployee,
  DepartmentEngagement,
  TimePeriod,
} from "./types";

export type OrgUserRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  full_name: string | null;
  email: string | null;
  job_title: string | null;
  department_id: string | null;
  reports_to: string | null;
  employment_status: string | null;
  level: number | null;
  join_date: string | null;
};

export type DepartmentRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  name: string;
  head_user_id: string | null;
  color: string | null;
};

export type ReviewRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  reviewer_id: string;
  rating: number;
  status: string;
  type: string;
  last_review_date: string | null;
  next_review_date: string | null;
  feedback: string | null;
  created_at: string;
};

export type CalendarEventRow = {
  $id: string;
  $createdAt: string;
  company_id: string;
  user_id: string;
  user_name: string;
  leave_type: string;
  start_date: string;
  end_date: string;
  created_at: string;
};

export const TIME_PERIODS: TimePeriod[] = [
  { value: "30d", label: "30 Days" },
  { value: "90d", label: "90 Days" },
  { value: "6m", label: "6 Months" },
  { value: "12m", label: "12 Months" },
];

export function monthsBetween(from: string | null, to: Date = new Date()): number {
  if (!from) return 0;
  try {
    const d = new Date(from);
    return Math.max(0, Math.round((to.getTime() - d.getTime()) / (1000 * 60 * 60 * 24 * 30)));
  } catch {
    return 0;
  }
}

export function initialsFromName(name: string | null | undefined): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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

export type AnalyticsBundle = {
  metrics: MetricCardData[];
  heatmap: HeatmapCell[];
  diversity: DiversityData[];
  trend: TrendPoint[];
  atRisk: AtRiskEmployee[];
  engagement: DepartmentEngagement[];
};

export function computeAnalytics(
  users: OrgUserRow[],
  departments: DepartmentRow[],
  reviews: ReviewRow[],
  events: CalendarEventRow[],
  sinceDate: Date
): AnalyticsBundle {
  const activeUsers = users.filter((u) => u.employment_status === "active" || !u.employment_status);
  const inactiveUsers = users.filter((u) => u.employment_status && u.employment_status !== "active");
  const totalHeadcount = activeUsers.length;
  const turnoverRate = users.length === 0 ? 0 : Math.round((inactiveUsers.length / users.length) * 100);

  const tenures = activeUsers
    .map((u) => monthsBetween(u.join_date))
    .filter((m) => m > 0);
  const avgTenureMonths = tenures.length === 0 ? 0 : Math.round(tenures.reduce((a, b) => a + b, 0) / tenures.length);

  const sinceMs = sinceDate.getTime();
  const sinceEvents = events.filter((e) => new Date(e.start_date || e.created_at).getTime() >= sinceMs);
  const leaveCount = sinceEvents.length;
  const leaveRate = totalHeadcount === 0 ? 0 : Math.round((leaveCount / totalHeadcount) * 100);

  const metrics: MetricCardData[] = [
    {
      id: "headcount",
      label: "Total Headcount",
      value: String(totalHeadcount),
      change: `${activeUsers.length} active`,
      isPositive: true,
      iconName: "users",
      iconBg: "#0E0F0C",
      iconColor: "#FFFFFF",
    },
    {
      id: "turnover",
      label: "Turnover Rate",
      value: `${turnoverRate}%`,
      change: `${inactiveUsers.length} former`,
      isPositive: turnoverRate < 15,
      iconName: "trending-down",
      iconBg: "#FFF0E8",
      iconColor: "#FF5A1F",
    },
    {
      id: "avgTenure",
      label: "Avg Tenure",
      value: `${avgTenureMonths}mo`,
      change: tenures.length === 0 ? "—" : `max ${Math.max(...tenures)}mo`,
      isPositive: avgTenureMonths >= 12,
      iconName: "clock",
      iconBg: "#FF5A1F",
      iconColor: "#FFFFFF",
    },
    {
      id: "leaveUsage",
      label: "Leave Events",
      value: String(leaveCount),
      change: `${leaveRate}% took leave`,
      isPositive: leaveRate < 60,
      iconName: "calendar",
      iconBg: "#F4F2EC",
      iconColor: "#0E0F0C",
    },
  ];

  const deptNameMap: Record<string, string> = {};
  departments.forEach((d) => {
    deptNameMap[d.$id] = d.name;
  });

  const roleBuckets: Record<string, Record<string, { riskSum: number; count: number; headcount: number }>> = {};
  activeUsers.forEach((u) => {
    const dept = deptNameMap[u.department_id || ""] || "Unassigned";
    const role = u.job_title || "Other";
    if (!roleBuckets[dept]) roleBuckets[dept] = {};
    if (!roleBuckets[dept][role]) roleBuckets[dept][role] = { riskSum: 0, count: 0, headcount: 0 };
    roleBuckets[dept][role].headcount += 1;
    const userReviews = reviews.filter((r) => r.user_id === u.$id);
    let risk = 0;
    if (userReviews.length === 0) risk += 30;
    else {
      const lowRating = userReviews.some((r) => (r.rating || 0) <= 2);
      if (lowRating) risk += 40;
    }
    const tenure = monthsBetween(u.join_date);
    if (tenure > 0 && tenure < 6) risk += 10;
    if (u.employment_status && u.employment_status !== "active") risk += 50;
    roleBuckets[dept][role].riskSum += risk;
    roleBuckets[dept][role].count += 1;
  });

  const heatmap: HeatmapCell[] = [];
  Object.keys(roleBuckets).forEach((dept) => {
    Object.keys(roleBuckets[dept]).forEach((role) => {
      const b = roleBuckets[dept][role];
      const avg = b.count === 0 ? 0 : Math.round(b.riskSum / b.count);
      heatmap.push({ department: dept, role, riskScore: Math.min(100, avg), headcount: b.headcount });
    });
  });
  heatmap.sort((a, b) => b.riskScore - a.riskScore);

  const deptCounts: Record<string, number> = {};
  activeUsers.forEach((u) => {
    const dept = deptNameMap[u.department_id || ""] || "Unassigned";
    deptCounts[dept] = (deptCounts[dept] || 0) + 1;
  });
  const diversity: DiversityData[] = [
    {
      category: "Department Distribution",
      segments: Object.entries(deptCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([label, value], i) => ({
          label,
          value,
          percentage: totalHeadcount === 0 ? 0 : Math.round((value / totalHeadcount) * 100),
          color: AVATAR_PALETTE[i % AVATAR_PALETTE.length],
        })),
    },
    {
      category: "Tenure Buckets",
      segments: [
        { label: "< 6mo", value: activeUsers.filter((u) => monthsBetween(u.join_date) < 6).length, percentage: 0, color: AVATAR_PALETTE[0] },
        { label: "6-12mo", value: activeUsers.filter((u) => { const m = monthsBetween(u.join_date); return m >= 6 && m < 12; }).length, percentage: 0, color: AVATAR_PALETTE[1] },
        { label: "1-3yr", value: activeUsers.filter((u) => { const m = monthsBetween(u.join_date); return m >= 12 && m < 36; }).length, percentage: 0, color: AVATAR_PALETTE[2] },
        { label: "3yr+", value: activeUsers.filter((u) => monthsBetween(u.join_date) >= 36).length, percentage: 0, color: AVATAR_PALETTE[3] },
      ].map((s) => ({ ...s, percentage: totalHeadcount === 0 ? 0 : Math.round((s.value / totalHeadcount) * 100) })),
    },
    {
      category: "Employment Status",
      segments: [
        { label: "Active", value: activeUsers.length, percentage: 0, color: "#22C55E" },
        { label: "On Leave", value: inactiveUsers.filter((u) => u.employment_status === "on_leave").length, percentage: 0, color: "#F59E0B" },
        { label: "Terminated", value: inactiveUsers.filter((u) => u.employment_status === "terminated").length, percentage: 0, color: "#EF4444" },
        { label: "Other", value: inactiveUsers.filter((u) => u.employment_status !== "terminated" && u.employment_status !== "on_leave").length, percentage: 0, color: "#8A8A82" },
      ].map((s) => ({ ...s, percentage: users.length === 0 ? 0 : Math.round((s.value / users.length) * 100) })),
    },
  ];

  const trend: TrendPoint[] = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const next = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
    const monthEvents = events.filter((e) => {
      try {
        const ed = new Date(e.start_date || e.created_at);
        return ed >= d && ed < next;
      } catch {
        return false;
      }
    });
    const hires = users.filter((u) => {
      if (!u.join_date) return false;
      try {
        const jd = new Date(u.join_date);
        return jd >= d && jd < next;
      } catch {
        return false;
      }
    });
    const monthName = d.toLocaleString("en-US", { month: "short" });
    trend.push({ month: monthName, value: monthEvents.length, secondary: hires.length });
  }

  const reviewsByUser: Record<string, ReviewRow[]> = {};
  reviews.forEach((r) => {
    if (!reviewsByUser[r.user_id]) reviewsByUser[r.user_id] = [];
    reviewsByUser[r.user_id].push(r);
  });

  const atRisk: AtRiskEmployee[] = [];
  activeUsers.forEach((u) => {
    const userReviews = reviewsByUser[u.$id] || [];
    let riskScore = 0;
    const factors: string[] = [];
    if (userReviews.length === 0) {
      riskScore += 40;
      factors.push("No recent review");
    } else {
      const lowest = Math.min(...userReviews.map((r) => r.rating || 0));
      if (lowest <= 2) {
        riskScore += 40;
        factors.push("Low review rating");
      } else if (lowest === 3) {
        riskScore += 20;
        factors.push("Mixed review");
      }
    }
    const tenure = monthsBetween(u.join_date);
    if (tenure > 0 && tenure < 6) {
      riskScore += 15;
      factors.push("Recent hire");
    }
    if (riskScore >= 40) {
      const level: "critical" | "high" | "medium" =
        riskScore >= 70 ? "critical" : riskScore >= 50 ? "high" : "medium";
      const deptName = deptNameMap[u.department_id || ""] || "Unassigned";
      const lastReview = userReviews.length > 0
        ? [...userReviews].sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""))[0].last_review_date || userReviews[0].created_at
        : new Date().toISOString();
      atRisk.push({
        id: atRisk.length + 1,
        name: u.full_name || "Unknown",
        role: u.job_title || "Employee",
        department: deptName,
        riskScore: Math.min(100, riskScore),
        riskLevel: level,
        tenureMonths: tenure,
        lastReview,
        keyFactors: factors,
      });
    }
  });
  atRisk.sort((a, b) => b.riskScore - a.riskScore);

  const engagementByDept: Record<string, { sum: number; count: number }> = {};
  reviews.forEach((r) => {
    const u = users.find((usr) => usr.$id === r.user_id);
    if (!u) return;
    const dept = deptNameMap[u.department_id || ""] || "Unassigned";
    if (!engagementByDept[dept]) engagementByDept[dept] = { sum: 0, count: 0 };
    engagementByDept[dept].sum += r.rating || 0;
    engagementByDept[dept].count += 1;
  });
  const engagement: DepartmentEngagement[] = Object.entries(engagementByDept)
    .map(([name, v], i) => ({
      name,
      engagement: v.count === 0 ? 0 : Math.round((v.sum / v.count) * 20),
      satisfaction: v.count === 0 ? 0 : Math.round((v.sum / v.count) * 20),
      eNPS: v.count === 0 ? 0 : Math.round((v.sum / v.count) * 10),
      color: AVATAR_PALETTE[i % AVATAR_PALETTE.length],
    }))
    .sort((a, b) => b.engagement - a.engagement);

  return { metrics, heatmap, diversity, trend, atRisk, engagement };
}
