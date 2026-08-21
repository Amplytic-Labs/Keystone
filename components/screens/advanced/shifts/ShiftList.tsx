import React, { useMemo, useState } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import ShiftCard from "./ShiftCard";
import ShiftFilter from "./ShiftFilter";
import { shiftsData, weekDays } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ShiftListProps = {
  selectedIndex: number;
};

const ShiftList = ({ selectedIndex }: ShiftListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const [filterValue, setFilterValue] = useState("all");

  const selectedDay = weekDays[selectedIndex];
  const dayTitle = `${selectedDay.dayName === "Mon" ? "Monday" : selectedDay.dayName === "Tue" ? "Tuesday" : selectedDay.dayName === "Wed" ? "Wednesday" : selectedDay.dayName === "Thu" ? "Thursday" : selectedDay.dayName === "Fri" ? "Friday" : selectedDay.dayName === "Sat" ? "Saturday" : "Sunday"}, Mar ${selectedDay.date}`;

  const filteredShifts = useMemo(() => {
    if (filterValue === "all") return shiftsData;
    return shiftsData.filter((s) => s.type.toLowerCase() === filterValue);
  }, [filterValue]);

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 17,
              color: foreground,
              lineHeight: 22,
              marginBottom: 2,
            }}
          >
            {dayTitle}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {shiftsData.length} shifts scheduled
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: surfaceSecondary,
            borderRadius: 20,
          }}
        >
          <StyledFeather name="users" size={14} color="#0E0F0C" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: foreground,
            }}
          >
            {shiftsData.length} staff
          </Text>
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <ShiftFilter value={filterValue} onValueChange={setFilterValue} />
      </View>

      <View>
        {filteredShifts.length > 0 ? (
          filteredShifts.map((shift) => (
            <ShiftCard key={shift.id} shift={shift} />
          ))
        ) : (
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 32,
              backgroundColor: surface,
              borderRadius: 20,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 14,
                color: mutedForeground,
              }}
            >
              No shifts match this filter
            </Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default ShiftList;
