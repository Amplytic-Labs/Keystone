import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

export type ScheduleItem = {
  id: string;
  time: string;
  title: string;
  type: "interview" | "orientation" | "exit";
};

type TodayScheduleProps = {
  items: ScheduleItem[];
};

const TYPE_COLORS: Record<ScheduleItem["type"], string> = {
  interview: "#A855F7",
  orientation: "#3B82F6",
  exit: "#FF5A1F",
};

const TYPE_LABELS: Record<ScheduleItem["type"], string> = {
  interview: "Interview",
  orientation: "Orientation",
  exit: "Exit Interview",
};

const TodaySchedule = ({ items }: TodayScheduleProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const surfaceTertiary = useThemeColor("surface-tertiary" as never);
  return (
    <View style={{ backgroundColor: surface, borderRadius: 16, padding: 16 }}>
      <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 15, color: foreground, marginBottom: 12 }}>
        Today's Schedule
      </Text>

      {items.map((item, index) => (
        <View
          key={item.id}
          style={{
            flexDirection: "row",
            gap: 12,
            paddingBottom: index < items.length - 1 ? 12 : 0,
          }}
        >
          <View style={{ alignItems: "center", width: 48 }}>
            <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 12, color: accent, textAlign: "right" }}>
              {item.time}
            </Text>
            <View
              style={{
                width: 2,
                flex: 1,
                backgroundColor: surfaceTertiary,
                marginTop: 4,
              }}
            />
          </View>

          <View style={{ flex: 1, paddingBottom: 4 }}>
            <Text style={{ fontFamily: "Inter-Medium", fontSize: 13, color: foreground }}>
              {item.title}
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
              }}
            >
              <View
                style={{
                  backgroundColor: `${TYPE_COLORS[item.type]}20`,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                  borderRadius: 4,
                }}
              >
                <Text style={{ fontFamily: "Inter-Medium", fontSize: 10, color: TYPE_COLORS[item.type] }}>
                  {TYPE_LABELS[item.type]}
                </Text>
              </View>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
};

export default TodaySchedule;
