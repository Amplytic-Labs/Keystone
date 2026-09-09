import React from "react";
import { View, Text, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";
import { formatMoney, type PayrollRunRow } from "./data";

type PayrollSummaryProps = {
  runs: PayrollRunRow[];
};

const PayrollSummary = ({ runs }: PayrollSummaryProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  const recentRuns = runs.slice(0, 5);
  const totalGross = recentRuns.reduce((sum, r) => sum + (r.total_gross || 0), 0);
  const totalNet = recentRuns.reduce((sum, r) => sum + (r.total_net || 0), 0);
  const totalEmployees = recentRuns.reduce((sum, r) => sum + (r.total_employees || 0), 0);
  const currency = recentRuns[0]?.currency || null;

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 24,
        padding: 20,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: foreground,
          marginBottom: 14,
        }}
      >
        Payroll Summary ({recentRuns.length} runs)
      </Text>

      {recentRuns.length === 0 ? (
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            textAlign: "center",
            paddingVertical: 16,
          }}
        >
          No payroll runs yet.
        </Text>
      ) : (
        <>
          <View style={{ flexDirection: "row", gap: 12, marginBottom: 14 }}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: mutedForeground,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Total Gross
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 18,
                  color: foreground,
                  marginTop: 2,
                }}
              >
                {formatMoney(totalGross, currency)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: mutedForeground,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Total Net
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 18,
                  color: "#FF5A1F",
                  marginTop: 2,
                }}
              >
                {formatMoney(totalNet, currency)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: mutedForeground,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                Employees
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 18,
                  color: foreground,
                  marginTop: 2,
                }}
              >
                {totalEmployees}
              </Text>
            </View>
          </View>

          <View style={{ gap: 8 }}>
            {recentRuns.map((r) => {
              const ratio = r.total_gross > 0 ? Math.round((r.total_net / r.total_gross) * 100) : 0;
              return (
                <View
                  key={r.$id}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    paddingVertical: 6,
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 12,
                        color: foreground,
                      }}
                    >
                      {new Date(r.pay_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 10,
                        color: mutedForeground,
                        marginTop: 2,
                      }}
                    >
                      {r.total_employees || 0} employees · {r.status}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 12,
                      color: foreground,
                    }}
                  >
                    {formatMoney(r.total_net || 0, r.currency)}
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
};

export default PayrollSummary;
