import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ScheduleItem } from "./types";
import { SCHEDULE_TYPE_META } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ScheduleTimelineProps = {
  items: ScheduleItem[];
  onViewCalendar: () => void;
};

const ScheduleTimeline = ({ items, onViewCalendar }: ScheduleTimelineProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const surfaceTertiary = useThemeColor("surface-tertiary" as never);
  return (
    <View style={{ paddingHorizontal: 16, marginTop: 20 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 16,
            color: foreground,
          }}
        >
          Today's Schedule
        </Text>
        <Pressable
          onPress={onViewCalendar}
          hitSlop={6}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: accent,
            }}
          >
            View Calendar
          </Text>
        </Pressable>
      </View>

      <View
        style={{
          backgroundColor: surface,
          borderRadius: 12,
          padding: 16,
          borderWidth: 1,
          borderColor: border,
        }}
      >
        {items.map((item, idx) => {
          const meta = SCHEDULE_TYPE_META[item.type];
          const isLast = idx === items.length - 1;
          return (
            <View
              key={idx}
              style={{
                flexDirection: "row",
                gap: 12,
                paddingBottom: isLast ? 0 : 12,
              }}
            >
              <View style={{ alignItems: "center", width: 64 }}>
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: accent,
                    textAlign: "right",
                    width: "100%",
                  }}
                >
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
              <View style={{ flex: 1, paddingBottom: isLast ? 0 : 12 }}>
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 14,
                    color: foreground,
                    lineHeight: 18,
                  }}
                >
                  {item.title}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    marginTop: 4,
                    backgroundColor: meta.bg,
                    borderRadius: 4,
                    paddingVertical: 2,
                    paddingHorizontal: 6,
                    alignSelf: "flex-start",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 10,
                      color: meta.text,
                    }}
                  >
                    {meta.label}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default ScheduleTimeline;
