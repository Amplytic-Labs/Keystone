import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { PAYROLL_RUN } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type PayrollRunCardProps = {
  onBranchPress?: () => void;
  onRunPayroll?: () => void;
};

const PayrollRunCard = ({ onBranchPress, onRunPayroll }: PayrollRunCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20 }}>
      <View
        className="bg-surface"
        style={{
          borderRadius: 24,
          padding: 24,
          gap: 16,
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
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 17,
              fontWeight: "700",
              color: foreground,
              letterSpacing: -0.34,
            }}
          >
            {PAYROLL_RUN.title}
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: "rgba(34, 197, 94, 0.15)",
              borderRadius: 8,
              paddingHorizontal: 12,
              paddingVertical: 6,
            }}
          >
            <StyledFeather name="check-circle" size={14} color="#22C55E" />
            <Text
              style={{
                fontFamily: "Inter-Bold",
                fontSize: 12,
                fontWeight: "700",
                color: "#16A34A",
                letterSpacing: 0.3,
              }}
            >
              {PAYROLL_RUN.statusLabel}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={onBranchPress}
          hitSlop={4}
          style={({ pressed }) => ({
            opacity: pressed ? 0.85 : 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: background,
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 12,
          })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            <StyledFeather name="home" size={18} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 14,
                fontWeight: "500",
                color: foreground,
              }}
            >
              {PAYROLL_RUN.branchLabel}
            </Text>
          </View>
          <StyledFeather name="chevron-down" size={16} color="#8A8A82" />
        </Pressable>

        <Pressable
          onPress={onRunPayroll}
          hitSlop={4}
          style={({ pressed }) => ({
            opacity: pressed ? 0.92 : 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            backgroundColor: "#FF5A1F",
            borderRadius: 16,
            paddingVertical: 16,
            paddingHorizontal: 24,
            width: "100%",
          })}
        >
          <StyledFeather name="play" size={20} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 15,
              fontWeight: "700",
              color: "#FFFFFF",
              letterSpacing: 1,
            }}
          >
            {PAYROLL_RUN.buttonLabel}
          </Text>
        </Pressable>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingTop: 4,
          }}
        >
          <StyledFeather name="calendar" size={14} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              fontWeight: "400",
              color: mutedForeground,
            }}
          >
            {PAYROLL_RUN.lastRunInfo}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default PayrollRunCard;
