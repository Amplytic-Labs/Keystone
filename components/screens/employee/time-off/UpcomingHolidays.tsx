import React from "react";
import { View, Text } from "react-native";
import { UPCOMING_HOLIDAYS } from "./data";
import { useThemeColor } from "heroui-native";

const UpcomingHolidays = () => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ marginHorizontal: 20, marginTop: 20 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: foreground,
          marginBottom: 12,
        }}
      >
        Upcoming Holidays
      </Text>
      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          padding: 14,
        }}
      >
        {UPCOMING_HOLIDAYS.map((holiday, index) => {
          const isLast = index === UPCOMING_HOLIDAYS.length - 1;
          return (
            <View
              key={holiday.name}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: isLast ? 0 : 10,
                marginBottom: isLast ? 0 : 10,
                borderBottomWidth: isLast ? 0 : 1,
                borderBottomColor: "rgba(255,255,255,0.08)",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 13,
                  color: "#FFFFFF",
                }}
              >
                {holiday.name}
              </Text>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 13,
                  color: accent,
                }}
              >
                {holiday.day}, {holiday.date}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default UpcomingHolidays;
