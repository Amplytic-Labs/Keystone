import React from "react";
import { View, Text, ViewStyle, useWindowDimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar, ProgressRing } from "@/components/common/charts";
import { COURSES, type Course } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const CourseCard = ({ course }: { course: Course }) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const { width: screenWidth } = useWindowDimensions();
  const isCompleted = course.status === "completed";
  const isNotStarted = course.status === "not-started";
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

  return (
    <View style={cardStyle}>
      <LinearGradient
        colors={[course.gradientStart, course.gradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 100,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather
          name={isCompleted ? "check-circle" : "book-open"}
          size={isCompleted ? 32 : 28}
          color={isCompleted ? "#FFFFFF" : "rgba(255,255,255,0.9)"}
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
              {course.duration}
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
              {course.enrolled} enrolled
            </Text>
          </View>
        </View>

        {!isNotStarted && (
          <View style={{ marginTop: 4 }}>
            <ProgressBar
              progress={course.progress}
              width={barWidth}
              height={6}
              color={isCompleted ? "#22C55E" : "#FF5A1F"}
              trackColor="#F4F2EC"
              radius={9999}
            />
          </View>
        )}
      </View>

      <View
        style={{
          width: 56,
          alignItems: "center",
          justifyContent: "center",
          paddingRight: 12,
        }}
      >
        {isNotStarted ? (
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
            <StyledFeather name="play" size={14} color="#0E0F0C" />
          </View>
        ) : (
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            <ProgressRing
              progress={course.progress}
              size={40}
              strokeWidth={4}
              centerLabel={`${course.progress}%`}
              centerLabelColor="#0E0F0C"
            />
          </View>
        )}
      </View>
    </View>
  );
};

const CourseList = () => {
  return (
    <View style={{ gap: 12 }}>
      {COURSES.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </View>
  );
};

export default CourseList;
