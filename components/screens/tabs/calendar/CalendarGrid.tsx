import React, { useState } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import { Calendar, type CalendarItem } from "@/components/ui/calendar";

const StyledFeather = withUniwind(Feather);

const CALENDAR_ITEMS: CalendarItem[] = [
  { date: "2026-03-20", date2: "2026-03-22", color: "#FF5A1F" },
  { date: "2026-03-10", color: "#6366F1" },
  { date: "2026-04-02", date2: "2026-04-08", color: "#8B5CF6" },
  { date: "2026-03-25", color: "#22C55E" },
];

const CalendarGrid = () => {
  const surface = useThemeColor("surface");
  const foreground = useThemeColor("foreground");
  const [selectedDate, setSelectedDate] = useState<string>("");

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 20 }}>
      <View style={{ backgroundColor: surface, borderRadius: 20, padding: 16 }}>
        <Calendar
          data={CALENDAR_ITEMS}
          year={2026}
          onDatePress={(date) => setSelectedDate(date)}
        />
      </View>

      {selectedDate ? (
        <View style={{ marginTop: 12, paddingHorizontal: 4 }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: foreground }}>
            Selected: {selectedDate}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

export default CalendarGrid;
