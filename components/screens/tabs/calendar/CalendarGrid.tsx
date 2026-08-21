import React, { useState, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import {
  WEEKDAYS,
  MONTH_NAMES,
  generateCalendarDays,
} from "./data";

const StyledFeather = withUniwind(Feather);

const CalendarGrid = () => {
  const background = useThemeColor("background");

  const [currentDate, setCurrentDate] = useState(new Date(2026, 2, 18));

  const calendarDays = useMemo(() => generateCalendarDays(), []);
  const monthLabel = `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  return (
    <View className="px-6 pb-5">
      <View className="bg-surface rounded-[20px] p-4">
        <View className="flex-row items-center justify-between mb-4">
          <Pressable
            onPress={prevMonth}
            hitSlop={8}
            className="items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: background,
            }}
          >
            <StyledFeather name="chevron-left" size={18} className="text-foreground" />
          </Pressable>
          <Text className="text-[16px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
            {monthLabel}
          </Text>
          <Pressable
            onPress={nextMonth}
            hitSlop={8}
            className="items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: background,
            }}
          >
            <StyledFeather name="chevron-right" size={18} className="text-foreground" />
          </Pressable>
        </View>

        <View className="flex-row mb-2">
          {WEEKDAYS.map((day) => (
            <View key={day} style={{ flex: 1, alignItems: "center", paddingHorizontal: 2 }}>
              <Text
                className="text-[11px] font-semibold text-muted-foreground uppercase"
                style={{fontFamily: "Inter-SemiBold", letterSpacing: 0.5 }}
              >
                {day}
              </Text>
            </View>
          ))}
        </View>

        <View className="flex-row flex-wrap">
          {calendarDays.map((dayInfo, index) => {
            const cellBg = dayInfo.isToday
              ? "#0E0F0C"
              : dayInfo.hasEvent
              ? "#F4F2EC"
              : "transparent";
            const textColor = dayInfo.isCurrentMonth
              ? dayInfo.isToday
                ? "#FFFFFF"
                : "#0E0F0C"
              : "#C4C4BE";
            return (
              <View
                key={index}
                style={{
                  width: "14.2857%",
                  aspectRatio: 1,
                  paddingHorizontal: 2,
                  paddingVertical: 2,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    borderRadius: 12,
                    backgroundColor: cellBg,
                    alignItems: "center",
                    justifyContent: "center",
                    position: "relative",
                  }}
                >
                  <Text
                    className={dayInfo.isToday ? "font-bold" : "font-medium"}
                    style={{ fontSize: 14, color: textColor }}
                  >
                    {dayInfo.day}
                  </Text>
                  {(dayInfo.hasEvent || dayInfo.isToday) && (
                    <View
                      style={{
                        width: 5,
                        height: 5,
                        borderRadius: 2.5,
                        backgroundColor: "#FF5A1F",
                        position: "absolute",
                        bottom: 4,
                      }}
                    />
                  )}
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

export default CalendarGrid;
