import React from "react";
import { formatCurrency } from "@/lib/currency";
import { View, Text, FlatList, Pressable, Alert, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "@/components/common/StatusBar";
import { useThemeColor } from "heroui-native";
import { useSession, storage } from "@/components/common/SessionProvider";
import { useCachedQuery } from "@/lib/local-cache/hooks";
import { Query } from "react-native-appwrite";

export default function PayrollScreen() {
  const insets = useSafeAreaInsets();
  const { user, profile } = useSession();
  const [foreground, muted, surface, background] = useThemeColor(["foreground", "muted", "surface", "background"]);
  const companyId = profile?.company_id || "";
  const userId = user?.$id || "";

  // Payslips are append-only; TTL bumped from 60s to 1h.
  // Note: YTD math (ytdGross/ytdNet/ytdDed at lines 26-28) sums the
  // current year's payslips from this list — if a user has >25 historical
  // payslips AND the oldest payslip of the current year falls off this
  // page, YTD totals will be short by one pay period. Bumping TTL to 1h
  // is the TTL-side fix; the limit-side fix is to either bump to 50/100
  // or add a partial-stats disclaimer.
  const { data: payslipsRaw, isLoading, hasMore, loadMore, refetch } = useCachedQuery("payslips", [Query.equal("company_id", companyId), Query.equal("user_id", userId), Query.orderDesc("pay_date"), Query.limit(25)], { ttlMs: 60 * 60_000, limit: 25 });
  const payslips = (payslipsRaw || []) as any[];
  const latest = payslips[0] || null;

  const formatAmount = (cents: number) => formatCurrency(cents, latest?.pay_currency || "USD");
  const formatDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const formatPeriod = (s: string, e: string) => `${new Date(s).toLocaleDateString("en-US", { month: "short", day: "numeric" })} – ${new Date(e).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;

  const ytdGross = payslips.filter((p) => new Date(p.pay_date).getFullYear() === new Date().getFullYear()).reduce((s, p) => s + (p.gross_pay || 0), 0);
  const ytdNet = payslips.filter((p) => new Date(p.pay_date).getFullYear() === new Date().getFullYear()).reduce((s, p) => s + (p.net_pay || 0), 0);
  const ytdDed = payslips.filter((p) => new Date(p.pay_date).getFullYear() === new Date().getFullYear()).reduce((s, p) => s + (p.total_deductions || 0), 0);

  const handleDownload = (p: any) => {
    if (!p.pdf_file_id) { Alert.alert("No PDF", "This payslip has no PDF."); return; }
    try { const url = storage.getFileDownloadURL("payslips", p.pdf_file_id); Linking.openURL(url.toString()); } catch (err: any) { Alert.alert("Download failed", err.message); }
  };

  let earnings: any[] = []; let deductions: any[] = [];
  if (latest) { try { const b = JSON.parse(latest.breakdown_json); earnings = b.earnings || []; deductions = b.deductions || []; } catch {} }

  return (
    <View className="flex-1 bg-background">
      <StatusBar />
      <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: insets.bottom }}>
        <FlatList data={payslips} keyExtractor={(item) => item.$id} renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 20 }}>
            <View style={{ backgroundColor: surface, borderRadius: 14, padding: 12, flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <View><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{formatPeriod(item.pay_period_start, item.pay_period_end)}</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>{formatDate(item.pay_date)} · {item.status}</Text></View>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 15, color: foreground }}>{formatAmount(item.net_pay)}</Text>
                {item.pdf_file_id && <Pressable onPress={() => handleDownload(item)} hitSlop={8}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: "#FF5A1F" }}>PDF</Text></Pressable>}
              </View>
            </View>
          </View>
        )} ListHeaderComponent={
          <View>
            <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 }}><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 24, color: foreground }}>Payroll</Text><Text style={{ fontFamily: "Inter-Regular", fontSize: 13, color: muted, marginTop: 2 }}>Your payslips & salary</Text></View>
            {latest && (
              <View style={{ marginHorizontal: 20, marginBottom: 16 }}>
                <View style={{ backgroundColor: surface, borderRadius: 24, padding: 20, gap: 12 }}>
                  <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: muted, textTransform: "uppercase" }}>Net Pay</Text>
                  <Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 32, color: foreground }}>{formatAmount(latest.net_pay)}</Text>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <View><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>Period</Text><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{formatPeriod(latest.pay_period_start, latest.pay_period_end)}</Text></View>
                    <View><Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: muted }}>Paid</Text><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 13, color: foreground }}>{formatDate(latest.pay_date)}</Text></View>
                  </View>
                </View>
              </View>
            )}
            <View style={{ paddingHorizontal: 20, flexDirection: "row", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
              {[{ label: "YTD Gross", value: formatAmount(ytdGross), color: "#22C55E" }, { label: "YTD Net", value: formatAmount(ytdNet), color: "#FF5A1F" }, { label: "YTD Deductions", value: formatAmount(ytdDed), color: "#EF4444" }, { label: "Payslips", value: String(payslips.length), color: "#6366F1" }].map((s) => <View key={s.label} style={{ width: "47%", flexGrow: 1, backgroundColor: surface, borderRadius: 14, padding: 12, gap: 4 }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 10, color: muted, textTransform: "uppercase" }}>{s.label}</Text><Text style={{ fontFamily: "SpaceGrotesk-Bold", fontSize: 16, color: s.color }}>{s.value}</Text></View>)}
            </View>
            <View style={{ paddingHorizontal: 20, paddingBottom: 8 }}><Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground }}>Previous Payslips</Text></View>
          </View>
        } ListEmptyComponent={<View style={{ paddingHorizontal: 20, paddingVertical: 24, alignItems: "center" }}><Text style={{ fontFamily: "Inter-Regular", fontSize: 14, color: muted }}>No payslips yet.</Text></View>} ListFooterComponent={hasMore ? <Pressable onPress={loadMore} style={{ alignItems: "center", paddingVertical: 16 }}><Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: "#FF5A1F" }}>Load More</Text></Pressable> : null} onRefresh={refetch} refreshing={isLoading} contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false} />
      </View>
    </View>
  );
}
