import React from "react";
import { View, Text } from "react-native";
import {
  EARNINGS,
  TOTAL_EARNINGS,
  DEDUCTIONS,
  TOTAL_DEDUCTIONS,
  LOP_DAYS,
  LOP_AMOUNT,
  TOTAL_LOP_ADJUSTMENT,
  GROSS_PAY_LABEL,
  GROSS_PAY_VALUE,
  LESS_DEDUCTIONS_LABEL,
  LESS_DEDUCTIONS_VALUE,
  NET_PAY_WITH_LOP,
} from "./data";

const SalaryBreakdownCard = () => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20 }}>
      <View
        className="bg-surface"
        style={{
          borderRadius: 32,
          padding: 24,
          gap: 20,
        }}
      >
        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontFamily: "Inter-Bold",
              fontSize: 13,
              fontWeight: "700",
              color: "#0E0F0C",
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            Earnings
          </Text>

          {EARNINGS.map((item) => (
            <View
              key={item.label}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 14,
                  fontWeight: "400",
                  color: "#8A8A82",
                }}
              >
                {item.label}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 15,
                  fontWeight: "600",
                  color: "#0E0F0C",
                }}
              >
                {item.amount}
              </Text>
            </View>
          ))}

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: "#EBE8E0",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Bold",
                fontSize: 14,
                fontWeight: "700",
                color: "#0E0F0C",
              }}
            >
              Total Earnings
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                fontWeight: "700",
                color: "#0E0F0C",
              }}
            >
              {TOTAL_EARNINGS}
            </Text>
          </View>
        </View>

        <View style={{ height: 1, backgroundColor: "#EBE8E0" }} />

        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontFamily: "Inter-Bold",
              fontSize: 13,
              fontWeight: "700",
              color: "#0E0F0C",
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            Deductions
          </Text>

          {DEDUCTIONS.map((item) => (
            <View
              key={item.label}
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 14,
                  fontWeight: "400",
                  color: "#8A8A82",
                }}
              >
                {item.label}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 15,
                  fontWeight: "600",
                  color: "#0E0F0C",
                }}
              >
                {item.amount}
              </Text>
            </View>
          ))}

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: "#EBE8E0",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Bold",
                fontSize: 14,
                fontWeight: "700",
                color: "#0E0F0C",
              }}
            >
              Total Deductions
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                fontWeight: "700",
                color: "#FF5A1F",
              }}
            >
              {TOTAL_DEDUCTIONS}
            </Text>
          </View>
        </View>

        <View style={{ height: 1, backgroundColor: "#EBE8E0" }} />

        <View style={{ gap: 12 }}>
          <Text
            style={{
              fontFamily: "Inter-Bold",
              fontSize: 13,
              fontWeight: "700",
              color: "#0E0F0C",
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            Loss of Pay (LOP)
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 14,
                fontWeight: "400",
                color: "#8A8A82",
              }}
            >
              LOP Days
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 15,
                fontWeight: "600",
                color: "#0E0F0C",
              }}
            >
              {LOP_DAYS}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 14,
                fontWeight: "400",
                color: "#8A8A82",
              }}
            >
              LOP Amount
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 15,
                fontWeight: "600",
                color: "#DC2626",
              }}
            >
              {LOP_AMOUNT}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: "#EBE8E0",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Bold",
                fontSize: 14,
                fontWeight: "700",
                color: "#0E0F0C",
              }}
            >
              Total LOP Adjustment
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                fontWeight: "700",
                color: "#DC2626",
              }}
            >
              {TOTAL_LOP_ADJUSTMENT}
            </Text>
          </View>
        </View>

        <View
          style={{
            gap: 8,
            padding: 16,
            backgroundColor: "#F4F2EC",
            borderRadius: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                fontWeight: "400",
                color: "#8A8A82",
              }}
            >
              {GROSS_PAY_LABEL}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 14,
                fontWeight: "600",
                color: "#0E0F0C",
              }}
            >
              {GROSS_PAY_VALUE}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                fontWeight: "400",
                color: "#8A8A82",
              }}
            >
              {LESS_DEDUCTIONS_LABEL}
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 14,
                fontWeight: "600",
                color: "#DC2626",
              }}
            >
              {LESS_DEDUCTIONS_VALUE}
            </Text>
          </View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingTop: 12,
              borderTopWidth: 1,
              borderTopColor: "#E0DDD5",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Bold",
                fontSize: 14,
                fontWeight: "700",
                color: "#0E0F0C",
              }}
            >
              Net Pay (with LOP)
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                fontWeight: "700",
                color: "#FF5A1F",
              }}
            >
              {NET_PAY_WITH_LOP}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default SalaryBreakdownCard;
