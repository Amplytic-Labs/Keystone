import React from "react";
import { View, Text } from "react-native";
import { UPCOMING_HOLIDAYS } from "./data";
import { useThemeColor } from "heroui-native";

const UpcomingHolidays = () => {
  const accent = useThemeColor("accent");
  return (
    <View className="px-6 pb-5">
      <Text className="text-[17px] font-semibold text-foreground mb-3" style={{fontFamily: "Inter-SemiBold"}}>
        Upcoming Holidays
      </Text>
      <View
        className="rounded-[16px] p-3.5"
        style={{ backgroundColor: "#0E0F0C", gap: 10 }}
      >
        {UPCOMING_HOLIDAYS.map((holiday, index) => {
          const isLast = index === UPCOMING_HOLIDAYS.length - 1;
          return (
            <View
              key={holiday.name}
              style={{
                paddingBottom: isLast ? 0 : 10,
                borderBottomWidth: isLast ? 0 : 1,
                borderBottomColor: "rgba(255, 255, 255, 0.08)",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                className="text-[13px] font-medium"
                style={{fontFamily: "Inter-Medium", color: "#FFFFFF" }}
              >
                {holiday.name}
              </Text>
              <Text
                className="text-[13px] font-semibold"
                style={{fontFamily: "Inter-SemiBold", color: accent }}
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
