import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { CURRENT_MONTH } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type AttendanceHeaderProps = {
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
};

const AttendanceHeader = ({ onPrevMonth, onNextMonth }: AttendanceHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 24, gap: 16 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontWeight: "700",
          fontSize: 30,
          lineHeight: 36,
          letterSpacing: -0.75,
          color: foreground,
        }}
      >
        Attendance
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 44,
          backgroundColor: surfaceSecondary,
          borderRadius: 22,
          paddingHorizontal: 8,
        }}
      >
        <Pressable
          onPress={onPrevMonth}
          hitSlop={8}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <StyledFeather name="chevron-left" size={20} color="#0E0F0C" />
        </Pressable>

        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontWeight: "600",
            fontSize: 16,
            color: foreground,
          }}
        >
          {CURRENT_MONTH}
        </Text>

        <Pressable
          onPress={onNextMonth}
          hitSlop={8}
          style={({ pressed }) => ({
            opacity: pressed ? 0.7 : 1,
            width: 36,
            height: 36,
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <StyledFeather name="chevron-right" size={20} color="#0E0F0C" />
        </Pressable>
      </View>
    </View>
  );
};

export default AttendanceHeader;
