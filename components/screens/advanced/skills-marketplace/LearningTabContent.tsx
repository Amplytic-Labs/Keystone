import React from "react";
import { View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { LEARNING_COURSES, MARKETPLACE_STATS } from "./data";
import type { LearningCourse } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type CourseCardProps = {
  course: LearningCourse;
};

const CourseCard = ({ course }: CourseCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  return (
    <View
      className="bg-surface rounded-[16px]"
      style={{ overflow: "hidden", flexDirection: "row", height: 105 }}
    >
      <LinearGradient
        colors={course.gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 90,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name="book-open" size={26} color="rgba(255,255,255,0.95)" />
      </LinearGradient>

      <View
        style={{
          flex: 1,
          paddingHorizontal: 14,
          paddingVertical: 12,
          justifyContent: "center",
          gap: 6,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 13,
            fontWeight: 600,
            color: foreground,
            lineHeight: 18,
          }}
          numberOfLines={1}
        >
          {course.title}
        </Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <Text className="text-[10px] text-muted-foreground">
            {course.provider}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
            <StyledFeather name="clock" size={10} color="#8A8A82" />
            <Text className="text-[10px] text-muted-foreground">
              {course.duration}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              flex: 1,
              height: 5,
              backgroundColor: background,
              borderRadius: 9999,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${course.progress || 5}%`,
                height: "100%",
                backgroundColor: course.progress > 0 ? "#FF5A1F" : "#E3E0D7",
                borderRadius: 9999,
              }}
            />
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
            <StyledFeather name="star" size={10} color="#F59E0B" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 10,
                fontWeight: 600,
                color: foreground,
              }}
            >
              {course.rating}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 3 }}>
          <StyledFeather name="zap" size={10} color="#22C55E" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 10,
              fontWeight: 500,
              color: "#22C55E",
            }}
          >
            Bridges: {course.skillGap}
          </Text>
        </View>
      </View>
    </View>
  );
};

const LearningTabContent = () => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16, gap: 14 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <StyledFeather name="book-open" size={18} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              fontWeight: 700,
              color: foreground,
            }}
          >
            Recommended for You
          </Text>
        </View>
      </View>

      <Text className="text-[12px] text-muted-foreground">
        Courses to bridge your skill gaps
      </Text>

      {LEARNING_COURSES.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}

      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          padding: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-around",
        }}
      >
        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              fontWeight: 700,
              color: accent,
            }}
          >
            {MARKETPLACE_STATS.coursesCompleted}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: "rgba(244, 242, 236, 0.6)",
              marginTop: 4,
            }}
          >
            Courses Done
          </Text>
        </View>
        <View
          style={{ width: 1, height: 40, backgroundColor: "rgba(255,255,255,0.1)" }}
        />
        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              fontWeight: 700,
              color: "#22C55E",
            }}
          >
            50hrs
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: "rgba(244, 242, 236, 0.6)",
              marginTop: 4,
            }}
          >
            Learning Time
          </Text>
        </View>
        <View
          style={{ width: 1, height: 40, backgroundColor: "rgba(255,255,255,0.1)" }}
        />
        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 24,
              fontWeight: 700,
              color: "#6366F1",
            }}
          >
            3
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: "rgba(244, 242, 236, 0.6)",
              marginTop: 4,
            }}
          >
            In Progress
          </Text>
        </View>
      </View>
    </View>
  );
};

export default LearningTabContent;
