import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ATTENDANCE_CHART_DATA } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const AttendanceOverviewCard = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
      <View
        className="bg-surface"
        style={{
          borderRadius: 32,
          padding: 24,
          gap: 24,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ gap: 4 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontWeight: "700",
                fontSize: 18,
                color: foreground,
              }}
            >
              Monthly Overview
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              Daily attendance this month
            </Text>
          </View>

          <View style={{ width: 16, height: 16 }}>
            <StyledFeather name="calendar" size={16} color="#0E0F0C" />
          </View>
        </View>

        <View
          style={{
            width: "100%",
            height: 140,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "flex-end",
            gap: 8,
            paddingBottom: 4,
          }}
        >
          {ATTENDANCE_CHART_DATA.map((item) => (
            <View
              key={item.day}
              style={{
                flex: 1,
                height: 130,
                justifyContent: "flex-end",
                alignItems: "center",
                gap: 8,
              }}
            >
              <View
                style={{
                  width: "100%",
                  maxWidth: 36,
                  height: item.height,
                  backgroundColor: item.color,
                  borderTopLeftRadius: item.status === "today" ? 12 : 10,
                  borderTopRightRadius: item.status === "today" ? 12 : 10,
                  opacity: item.status === "weekend" ? 0.5 : 1,
                }}
              />

              <Text
                style={{
                  fontFamily: "Inter-Bold",
                  fontWeight: "700",
                  fontSize: 10,
                  color: item.status === "today" ? "#FF5A1F" : "#8A8A82",
                }}
              >
                {item.day.charAt(0)}
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

export default AttendanceOverviewCard;
