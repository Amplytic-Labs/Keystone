import React, { useState, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import {
  WEEKDAY_LABELS,
  MONTH_NAMES,
  generateCalendarDays,
} from "./data";

const StyledFeather = withUniwind(Feather);

const TimeOffCalendar = () => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const [currentDate, setCurrentDate] = useState(new Date(2025, 2, 14));

  const calendarDays = useMemo(() => generateCalendarDays(), []);
  const monthLabel = `${MONTH_NAMES[currentDate.getMonth()]} ${currentDate.getFullYear()}`;

  const prevMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
    );
  };
  const nextMonth = () => {
    setCurrentDate(
      new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
    );
  };

  return (
    <View style={{ marginHorizontal: 20, marginTop: 20 }}>
      <View
        style={{
          backgroundColor: surface,
          borderRadius: 20,
          padding: 16,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 16,
          }}
        >
          <Pressable
            onPress={prevMonth}
            hitSlop={8}
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="chevron-left" size={18} color="#0E0F0C" />
          </Pressable>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 16,
              color: foreground,
            }}
          >
            {monthLabel}
          </Text>
          <Pressable
            onPress={nextMonth}
            hitSlop={8}
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="chevron-right" size={18} color="#0E0F0C" />
          </Pressable>
        </View>

        <View style={{ flexDirection: "row", marginBottom: 8 }}>
          {WEEKDAY_LABELS.map((day) => (
            <View
              key={day}
              style={{ flex: 1, alignItems: "center", paddingHorizontal: 2 }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: mutedForeground,
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                }}
              >
                {day}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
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
                  }}
                >
                  <Text
                    style={{
                      fontFamily: dayInfo.isToday
                        ? "SpaceGrotesk-Bold"
                        : "SpaceGrotesk-Medium",
                      fontSize: 14,
                      color: textColor,
                    }}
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
                        bottom: 6,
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

export default TimeOffCalendar;
