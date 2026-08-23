import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card } from "heroui-native";
import { weekDays } from "./data";

type MiniCalendarGridProps = {
  selectedIndex: number;
  onSelect: (index: number) => void;
};

const MiniCalendarGrid = ({ selectedIndex, onSelect }: MiniCalendarGridProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 16 }}>
      <Card
        className="bg-surface"
        style={{ borderRadius: 24, padding: 16 }}
      >
        <View style={{ flexDirection: "row", gap: 6 }}>
          {weekDays.map((day, index) => {
            const isToday = day.isToday;
            const isSelected = selectedIndex === index;
            const bg = isToday ? "#FF5A1F" : isSelected ? "#EBE8E0" : "transparent";
            const dayColor = isToday ? "#FFFFFF" : "#8A8A82";
            const dateColor = isToday || isSelected ? (isToday ? "#FFFFFF" : "#0E0F0C") : "#0E0F0C";
            return (
              <Pressable
                key={index}
                onPress={() => onSelect(index)}
                hitSlop={4}
                style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}
              >
                <View
                  style={{
                    alignItems: "center",
                    gap: 6,
                    paddingVertical: 12,
                    paddingHorizontal: 4,
                    borderRadius: 16,
                    backgroundColor: bg,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 11,
                      color: dayColor,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {day.dayName}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 18,
                      color: dateColor,
                      lineHeight: 22,
                    }}
                  >
                    {day.date}
                  </Text>
                  {day.hasShifts ? (
                    <View style={{ flexDirection: "row", gap: 3 }}>
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: isToday ? "#FFFFFF" : "#FF5A1F",
                        }}
                      />
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: isToday ? "#FFFFFF" : "#FFE4B5",
                        }}
                      />
                    </View>
                  ) : (
                    <View style={{ height: 6 }} />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>
    </View>
  );
};

export default MiniCalendarGrid;
