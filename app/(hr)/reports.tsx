import React, { useMemo, useState } from "react";
import { View, Text, ScrollView, ActivityIndicator, Share, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

import {
  ReportsHeader,
  PeriodFilter,
  MetricCard,
  DepartmentBreakdown,
  AttendanceTrendChart,
  PayrollSummary,
  LeaveUsageCard,
  ExportActions,
  PERIODS,
  periodRange,
  DEPARTMENT_PALETTE,
  formatMoney,
  monthLabel,
  type Metric,
  type DepartmentStat,
  type AttendancePoint,
  type UserProfileRow,
  type DepartmentRow,
  type AttendanceRecordRow,
  type LeaveRequestRow,
  type PayrollRunRow,
} from "@/components/screens/hr/reports";

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { profile, isHR, isAdministrator, isOwner } = useSession();
  const [foreground, muted, surface] = useThemeColor(["foreground", "muted", "surface"]);

  const companyId = profile?.company_id || "";
  const canView = isHR || isAdministrator || isOwner;
  const [activePeriod, setActivePeriod] = useState("This Month");

  const { start, end } = useMemo(() => periodRange(activePeriod), [activePeriod]);

  const { data: users, isLoading: usersLoading } = useCachedQuery<UserProfileRow>(
    "users",
    [Query.equal("company_id", companyId), Query.limit(25)],
    { ttlMs: 5 * 60_000, limit: 25 }
  );

  const { data: departments } = useCachedQuery<DepartmentRow>(
    "departments",
    [Query.equal("company_id", companyId), Query.limit(25)],
    { ttlMs: 5 * 60_000, limit: 25 }
  );

  const { data: attendance, isLoading: attendanceLoading } = useCachedQuery<AttendanceRecordRow>(
    "attendance_records",
    [
      Query.equal("company_id", companyId),
      Query.greaterThanEqual("date", start.split("T")[0]),
      Query.lessThanEqual("date", end.split("T")[0]),
      Query.orderAsc("date"),
      Query.limit(25),
    ],
    { ttlMs: 5 * 60_000, limit: 25 }
  );

  const { data: leaveRequests, isLoading: leaveLoading } = useCachedQuery<LeaveRequestRow>(
    "leave_requests",
    [
      Query.equal("company_id", companyId),
      Query.greaterThanEqual("start_date", start.split("T")[0]),
      Query.lessThanEqual("start_date", end.split("T")[0]),
      Query.orderDesc("created_at"),
      Query.limit(25),
    ],
    { ttlMs: 5 * 60_000, limit: 25 }
  );

  const { data: payrollRuns, isLoading: payrollLoading } = useCachedQuery<PayrollRunRow>(
    "payroll_runs",
    [
      Query.equal("company_id", companyId),
      Query.orderDesc("pay_date"),
      Query.limit(12),
    ],
    { ttlMs: 5 * 60_000, limit: 12 }
  );

  const activeEmployees = useMemo(
    () => (users || []).filter((u) => u.employment_status === "active"),
    [users]
  );

  const departmentStats = useMemo<DepartmentStat[]>(() => {
    const counts: Record<string, number> = {};
    activeEmployees.forEach((u) => {
      const deptId = u.department_id || "none";
      counts[deptId] = (counts[deptId] || 0) + 1;
    });
    const deptMap: Record<string, string> = {};
    (departments || []).forEach((d) => {
      deptMap[d.$id] = d.name;
    });
    return Object.entries(counts)
      .map(([deptId, count], idx) => ({
        name: deptId === "none" ? "Unassigned" : deptMap[deptId] || "Unknown",
        count,
        percentage: activeEmployees.length === 0 ? 0 : Math.round((count / activeEmployees.length) * 100),
        color: DEPARTMENT_PALETTE[idx % DEPARTMENT_PALETTE.length],
      }))
      .sort((a, b) => b.count - a.count);
  }, [activeEmployees, departments]);

  const attendanceTrend = useMemo<AttendancePoint[]>(() => {
    const byMonth: Record<string, { total: number; present: number }> = {};
    (attendance || []).forEach((a) => {
      try {
        const d = new Date(a.date);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        const label = d.toLocaleDateString("en-US", { month: "short" });
        if (!byMonth[key]) byMonth[key] = { total: 0, present: 0 };
        byMonth[key].total += 1;
        if (a.status === "present" || a.status === "late" || a.status === "remote") {
          byMonth[key].present += 1;
        }
      } catch {}
    });
    return Object.entries(byMonth)
      .map(([key, val]) => {
        const [, monthIdx] = key.split("-");
        const label = new Date(2020, parseInt(monthIdx, 10), 1).toLocaleDateString("en-US", { month: "short" });
        return {
          month: label,
          rate: val.total === 0 ? 0 : Math.round((val.present / val.total) * 100),
        };
      })
      .slice(-6);
  }, [attendance]);

  const metrics = useMemo<Metric[]>(() => {
    const totalHeadcount = activeEmployees.length;
    const totalAttendanceRecords = (attendance || []).length;
    const presentCount = (attendance || []).filter(
      (a) => a.status === "present" || a.status === "late" || a.status === "remote"
    ).length;
    const avgAttendance =
      totalAttendanceRecords === 0
        ? 0
        : Math.round((presentCount / totalAttendanceRecords) * 100);

    const recentPayroll = (payrollRuns || []).slice(0, 1);
    const lastPayrollNet = recentPayroll[0]?.total_net || 0;
    const payrollCurrency = recentPayroll[0]?.currency || null;
    const lastEmployees = recentPayroll[0]?.total_employees || 0;
    const costPerEmployee =
      lastEmployees > 0 ? Math.round(lastPayrollNet / lastEmployees) : 0;

    // Attrition rate = terminated / (active + terminated) * 100
    // totalHeadcount includes active only, so denominator should be active+terminated
    const terminated = (users || []).filter((u) => u.employment_status === "terminated").length;
    const totalIncludingTerminated = totalHeadcount + terminated;
    const attritionRate = totalIncludingTerminated === 0 ? 0 : Number(((terminated / totalIncludingTerminated) * 100).toFixed(1));

    return [
      {
        id: "headcount",
        label: "Total Headcount",
        value: String(totalHeadcount),
        change: `${activeEmployees.length} active`,
        isPositive: true,
        iconName: "users",
        iconBg: "#F4F2EC",
        iconColor: "#0E0F0C",
      },
      {
        id: "attrition",
        label: "Attrition Rate",
        value: `${attritionRate}%`,
        change: `${terminated} terminated`,
        isPositive: attritionRate < 5,
        iconName: "trending-down",
        iconBg: "#FFF0E8",
        iconColor: "#FF5A1F",
      },
      {
        id: "attendance",
        label: "Avg Attendance",
        value: `${avgAttendance}%`,
        change: `${totalAttendanceRecords} records`,
        isPositive: avgAttendance >= 85,
        iconName: "calendar",
        iconBg: "#FF5A1F",
        iconColor: "#FFFFFF",
      },
      {
        id: "cost",
        label: "Cost/Employee",
        value: formatMoney(costPerEmployee, payrollCurrency),
        change: `${lastEmployees} paid`,
        isPositive: costPerEmployee > 0,
        iconName: "dollar-sign",
        iconBg: "#F4F2EC",
        iconColor: "#0E0F0C",
      },
    ];
  }, [activeEmployees, attendance, payrollRuns, users]);

  const handleExportCsv = async () => {
    if (!canView) {
      Alert.alert("Permission denied", "Only HR+ can export reports.");
      return;
    }
    const rows: string[] = [];
    rows.push("Section,Field,Value");
    rows.push(`Headcount,Total,${activeEmployees.length}`);
    departmentStats.forEach((d) => {
      rows.push(`Department,${d.name},${d.count}`);
    });
    rows.push(`Attendance,Records,${(attendance || []).length}`);
    rows.push(`Attendance,Avg %,${metrics.find((m) => m.id === "attendance")?.value || ""}`);
    rows.push(`Leave,Requests,${(leaveRequests || []).length}`);
    (payrollRuns || []).forEach((r) => {
      rows.push(`Payroll,${new Date(r.pay_date).toLocaleDateString()},${r.total_net} ${r.currency || ""}`);
    });
    try {
      await Share.share({
        message: rows.join("\n"),
        title: `Keystone Report — ${activePeriod}`,
      });
    } catch {}
  };

  if (!canView) {
    return (
      <View className="flex-1 bg-background">
        <StatusBar />
        <View style={{ flex: 1, paddingTop: insets.top }}>
          <ReportsHeader onBack={() => router.back()} canExport={false} />
          <View style={{ alignItems: "center", paddingVertical: 40, paddingHorizontal: 24 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                color: foreground,
                textAlign: "center",
              }}
            >
              Access denied
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: muted,
                marginTop: 8,
                textAlign: "center",
              }}
            >
              Only HR+ can view reports.
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
          <ReportsHeader
            onBack={() => router.back()}
            onExportCsv={handleExportCsv}
            canExport={canView}
          />

          <PeriodFilter activePeriod={activePeriod} onChange={setActivePeriod} />

          {usersLoading || attendanceLoading || leaveLoading || payrollLoading ? (
            <View style={{ alignItems: "center", paddingVertical: 24 }}>
              <ActivityIndicator color="#FF5A1F" size="large" />
            </View>
          ) : null}

          <View style={{ paddingHorizontal: 20, marginTop: 8 }}>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
              {metrics.map((metric) => (
                <MetricCard key={metric.id} metric={metric} />
              ))}
            </View>
            {/* Partial-data disclaimer: headcount, attrition, attendance, and
                cost-per-employee stats are computed from the first 25 rows of
                each table (users, attendance_records, leave_requests, payroll_runs).
                For companies with > 25 employees, these are approximate. */}
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted, textAlign: "center", marginTop: 8, lineHeight: 16 }}>
              Stats reflect the first 25 rows of each table. For companies with more, totals are approximate.
            </Text>
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <DepartmentBreakdown departments={departmentStats} />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <AttendanceTrendChart data={attendanceTrend} />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <LeaveUsageCard leaveRequests={leaveRequests || []} totalEmployees={activeEmployees.length} />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <PayrollSummary runs={payrollRuns || []} />
          </View>

          <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
            <ExportActions onExportCsv={handleExportCsv} onShare={handleExportCsv} />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}
