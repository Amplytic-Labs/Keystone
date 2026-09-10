import React from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { StatusBar } from "@/components/common/StatusBar";
import { formatCurrency } from "@/lib/currency";
import { useThemeColor } from "heroui-native";
import { useSession } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

export default function SelfServiceScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";
  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString();

  // Attendance records are append-only history; TTL bumped from 30s to 5min
  // (records never change after creation, only new rows get appended).
  const { data: attRaw, refetch: refetchAtt } = useCachedQuery("attendance_records", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.greaterThanEqual("date", monthStart), Query.limit(31)], { ttlMs: 5 * 60_000, limit: 31 });
  const attendance = (attRaw || []) as any[];
  const attRate = attendance.length > 0 ? Math.round(attendance.filter((a) => a.status === "present" || a.status === "late").length / attendance.length * 100) : 0;
  const totalHours = attendance.reduce((s, a) => s + (a.work_hours || 0), 0);

  // Payslips are append-only; TTL bumped from 60s to 1h
  const { data: payslipsRaw, refetch: refetchPay } = useCachedQuery("payslips", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.orderDesc("pay_date"), Query.limit(5)], { ttlMs: 60 * 60_000, limit: 5 });
  const payslips = (payslipsRaw || []) as any[];
  const lastPayslip = payslips[0];

  const { data: balancesRaw, refetch: refetchBal } = useCachedQuery("leave_balances", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.equal("year", new Date().getFullYear()), Query.limit(10)], { ttlMs: 30_000, limit: 10 });
  const balances = (balancesRaw || []) as any[];
  const totalLeave = balances.reduce((s, b) => s + ((b.allocated_days || 0) + (b.carry_forward_days || 0) - (b.used_days || 0)), 0);

  const stats = [
    { label: "Attendance", value: `${attRate}%`, color: "#FF5A1F", icon: "calendar" },
    { label: "Hours", value: `${totalHours.toFixed(0)}h`, color: "#6366F1", icon: "clock" },
    { label: "Leave", value: `${totalLeave.toFixed(0)}d`, color: "#22C55E", icon: "send" },
    { label: "Last Pay", value: lastPayslip ? formatCurrency(lastPayslip.net_pay, lastPayslip.pay_currency || "USD") : "—", color: "#F59E0B", icon: "dollar-sign" },
  ];

  const quickActions = [
    { label: "Apply Leave", route: "/(tabs)/calendar?tab=myleave", color: "#FF5A1F" },
    { label: "Request Asset", route: "/(hr)/assets", color: "#6366F1" },
    { label: "Submit Expense", route: "/(advanced)/expenses", color: "#22C55E" },
    { label: "Raise Ticket", route: "/(advanced)/helpdesk", color: "#F59E0B" },
  ];

  const Body = (
    <View>
      <View style={{ paddingHorizontal: 20, marginTop: 16, flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
        {stats.map((s) => (
          <View key={s.label} style={{ width: "47%", flexGrow: 1, backgroundColor: surface, borderRadius: 14, padding: 12, gap: 4 }}>
            <Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted, textTransform: "uppercase" }}>{s.label}</Text>
            <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 18, color: s.color }}>{s.value}</Text>
          </View>
        ))}
      </View>

      {payslips.length > 0 && (
        <View style={{ marginHorizontal: 20, marginTop: 20 }}>
          <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 10 }}>Recent Payslips</Text>
          <View style={{ backgroundColor: surface, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4 }}>
            {payslips.map((p) => (
              <View key={p.$id} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#EBE8E0" }}>
                <View><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{new Date(p.pay_period_start).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {new Date(p.pay_period_end).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{new Date(p.pay_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</Text></View>
                <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 15, color: foreground }}>{formatCurrency(p.net_pay, p.pay_currency || "USD")}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={{ marginHorizontal: 20, marginTop: 20 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, marginBottom: 10 }}>Quick Actions</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {quickActions.map((a) => (
            <Pressable key={a.label} onPress={() => router.push(a.route as any)} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, width: "47%", flexGrow: 1 })}>
              <View style={{ backgroundColor: surface, borderRadius: 14, padding: 12, alignItems: "center", gap: 6 }}>
                <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: a.color + "15", alignItems: "center", justifyContent: "center" }}><Text style={{ fontSize: 14 }}>{a.label[0]}</Text></View>
                <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: foreground }}>{a.label}</Text>
              </View>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={[1]} keyExtractor={() => "body"} renderItem={() => Body} ListHeaderComponent={<View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Self Service</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>Your attendance, payslips & quick actions</Text></View>} onRefresh={async () => { await Promise.all([refetchAtt(), refetchPay(), refetchBal()]); }} refreshing={false} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
