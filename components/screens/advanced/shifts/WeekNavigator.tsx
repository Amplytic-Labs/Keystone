import React from "react";
import { View, Text, Pressable } from "react-native";
import { Card, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type WeekNavigatorProps = {
  rangeLabel?: string;
  subLabel?: string;
  onPrev?: () => void;
  onNext?: () => void;
  onToday?: () => void;
};

const WeekNavigator = ({
  rangeLabel = "Mar 17 – Mar 23",
  subLabel = "Week 12, 2025",
  onPrev,
  onNext,
  onToday,
}: WeekNavigatorProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 }}>
      <Card
        className="bg-surface"
        style={{
          borderRadius: 20,
          paddingHorizontal: 18,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Pressable
          onPress={onPrev}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="chevron-left" size={18} color="#0E0F0C" />
          </View>
        </Pressable>

        <View style={{ alignItems: "center", gap: 2 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 15,
              color: foreground,
            }}
          >
            {rangeLabel}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
            }}
          >
            {subLabel}
          </Text>
        </View>

        <Pressable
          onPress={onNext}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: background,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="chevron-right" size={18} color="#0E0F0C" />
          </View>
        </Pressable>
      </Card>

      <View style={{ alignItems: "center", marginTop: 12 }}>
        <Pressable
          onPress={onToday}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 20,
              paddingVertical: 8,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: border,
              backgroundColor: surface,
            }}
          >
            <StyledFeather name="calendar" size={14} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: foreground,
              }}
            >
              Today
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default WeekNavigator;
