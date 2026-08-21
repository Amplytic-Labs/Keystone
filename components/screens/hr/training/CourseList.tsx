import React from "react";
import { View, Text, ViewStyle } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { COURSES, type Course } from "./data";
import ProgressRing from "./ProgressRing";

const StyledFeather = withUniwind(Feather);

const CourseCard = ({ course }: { course: Course }) => {
  const isCompleted = course.status === "completed";
  const isNotStarted = course.status === "not-started";

  const cardStyle: ViewStyle = {
    backgroundColor: "#FFFFFF",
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
            color: "#0E0F0C",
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
                color: "#8A8A82",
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
                color: "#8A8A82",
              }}
            >
              {course.enrolled} enrolled
            </Text>
          </View>
        </View>

        {!isNotStarted && (
          <View
            style={{
              width: "100%",
              height: 6,
              backgroundColor: "#F4F2EC",
              borderRadius: 9999,
              overflow: "hidden",
              marginTop: 4,
            }}
          >
            <View
              style={{
                width: `${course.progress}%`,
                height: "100%",
                backgroundColor: isCompleted ? "#22C55E" : "#FF5A1F",
                borderRadius: 9999,
              }}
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
              backgroundColor: "#F4F2EC",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="play" size={14} color="#0E0F0C" />
          </View>
        ) : (
          <View style={{ alignItems: "center", justifyContent: "center" }}>
            <ProgressRing progress={course.progress} />
            <Text
              style={{
                position: "absolute",
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 10,
                color: "#0E0F0C",
              }}
            >
              {course.progress}%
            </Text>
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
