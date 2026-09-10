import React from "react";
import { View, Text, ViewStyle, useWindowDimensions, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar, ProgressRing } from "@/components/common/charts";
import { useThemeColor } from "heroui-native";
import type { CourseRow } from "./data";

const StyledFeather = withUniwind(Feather);

const GRADIENT_PALETTE: { start: string; end: string }[] = [
  { start: "#FF5A1F", end: "#FF8A5C" },
  { start: "#22C55E", end: "#4ADE80" },
  { start: "#6366F1", end: "#8B5CF6" },
  { start: "#0EA5E9", end: "#38BDF8" },
  { start: "#EC4899", end: "#F472B6" },
];

function gradientFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return GRADIENT_PALETTE[h % GRADIENT_PALETTE.length];
}

type CourseCardProps = {
  course: CourseRow;
  avgProgress?: number;
  isCompleted?: boolean;
  onPress?: () => void;
};

const CourseCard = ({ course, avgProgress = 0, isCompleted = false, onPress }: CourseCardProps) => {
  const background = useThemeColor("background");
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 228, 80);

  const cardStyle: ViewStyle = {
    backgroundColor: surface,
    borderRadius: 20,
    overflow: "hidden",
    flexDirection: "row",
    height: 110,
    borderWidth: 1,
    borderColor: isCompleted ? "#22C55E" : "transparent",
  };
  const grad = gradientFor(course.$id || course.title);

  return (
    <Pressable onPress={onPress} style={cardStyle}>
      <LinearGradient
        colors={[grad.start, grad.end]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 100,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ProgressRing
          progress={Math.round(avgProgress || 0)}
          size={60}
          strokeWidth={4}
          centerLabel={`${Math.round(avgProgress || 0)}%`}
          centerLabelColor="#0E0F0C"
        />
      </LinearGradient>

      <View
        style={{
          flex: 1,
          paddingVertical: 14,
          paddingHorizontal: 16,
          gap: 6,
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 15,
            color: foreground,
            lineHeight: 20,
          }}
          numberOfLines={1}
        >
          {course.title}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <StyledFeather name="clock" size={11} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {course.duration_hours || 0}h
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <StyledFeather name="users" size={11} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {course.enrolled_count || 0} enrolled
            </Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <StyledFeather name="tag" size={11} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {course.category || "General"}
            </Text>
          </View>
        </View>

        <View style={{ marginTop: 4 }}>
          <ProgressBar
            progress={Math.round(avgProgress || 0)}
            width={barWidth}
            height={6}
            color={isCompleted ? "#22C55E" : "#FF5A1F"}
            trackColor="#F4F2EC"
            radius={9999}
          />
        </View>
      </View>

      <View
        style={{
          width: 56,
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 12,
        }}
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
          <StyledFeather name="chevron-right" size={14} color="#0E0F0C" />
        </View>
      </View>
    </Pressable>
  );
};

export default CourseCard;
