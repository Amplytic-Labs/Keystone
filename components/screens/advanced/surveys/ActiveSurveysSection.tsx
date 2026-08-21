import React from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { ProgressBar } from "@/components/common/charts";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Survey, SurveyStatus } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type StatusBadgeProps = {
  status: SurveyStatus;
};

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const accent = useThemeColor("accent");
  const mutedForeground = useThemeColor("muted");

  const STATUS_CONFIG: Record<SurveyStatus, { bg: string; color: string; text: string }> = {
    "in-progress": { bg: "rgba(34, 197, 94, 0.1)", color: "#22C55E", text: "In Progress" },
    urgent: { bg: "rgba(255, 90, 31, 0.1)", color: accent, text: "Urgent" },
    completed: { bg: "rgba(34, 197, 94, 0.1)", color: "#22C55E", text: "Completed" },
    draft: { bg: "rgba(138, 138, 130, 0.1)", color: mutedForeground, text: "Draft" },
  };

  const config = STATUS_CONFIG[status];
  return (
    <View
      style={{
        backgroundColor: config.bg,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 9999,
      }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          fontWeight: 600,
          color: config.color,
        }}
      >
        {config.text}
      </Text>
    </View>
  );
};

type SurveyCardProps = {
  survey: Survey;
  onTakeSurvey: (survey: Survey) => void;
};

const SurveyCard = ({ survey, onTakeSurvey }: SurveyCardProps) => {
  const foreground = useThemeColor("foreground");
  const separator = useThemeColor("separator");
  const { width: screenWidth } = useWindowDimensions();
  const barColor = survey.status === "urgent" ? "#FF5A1F" : "#22C55E";
  const barWidth = screenWidth - 80;
  return (
    <View
      className="bg-surface rounded-[18px] p-4"
      style={{ gap: 12 }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 10,
              fontWeight: 600,
              color: survey.status === "urgent" ? "#FF5A1F" : "#0E0F0C",
              textTransform: "uppercase",
              letterSpacing: 0.5,
              opacity: 0.7,
            }}
          >
            {survey.category}
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 15,
              fontWeight: 600,
              color: foreground,
              marginTop: 4,
              marginBottom: 2,
              lineHeight: 20,
            }}
          >
            {survey.title}
          </Text>
          <Text
            className="text-[12px] text-muted-foreground"
          >
            {survey.description}
          </Text>
        </View>
        <StatusBadge status={survey.status} />
      </View>

      <View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <Text className="text-[12px] text-muted-foreground">Response Rate</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 13,
              fontWeight: 600,
              color: foreground,
            }}
          >
            {survey.responseRate}%
          </Text>
        </View>
        <ProgressBar
          progress={survey.responseRate}
          width={barWidth}
          height={8}
          color={barColor}
          trackColor="#F4F2EC"
          radius={9999}
        />
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 4,
          borderTopWidth: 1,
          borderTopColor: separator,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
          <StyledFeather name="clock" size={12} color="#8A8A82" />
          <Text className="text-[12px] text-muted-foreground">
            Ends in {survey.endsIn}
          </Text>
        </View>
        <Pressable
          onPress={() => onTakeSurvey(survey)}
          hitSlop={4}
          style={({ pressed }) => ({
            opacity: pressed ? 0.85 : 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: "#0E0F0C",
          })}
        >
          <StyledFeather name="send" size={12} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            Take Survey
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

type ActiveSurveysSectionProps = {
  surveys: Survey[];
  onCreateNew: () => void;
  onTakeSurvey: (survey: Survey) => void;
};

const ActiveSurveysSection = ({ surveys, onCreateNew, onTakeSurvey }: ActiveSurveysSectionProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 24 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 17,
            fontWeight: 600,
            color: foreground,
          }}
        >
          Active Surveys
        </Text>
        <Pressable
          onPress={onCreateNew}
          hitSlop={4}
          style={({ pressed }) => ({
            opacity: pressed ? 0.85 : 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 14,
            paddingVertical: 8,
            borderRadius: 10,
            backgroundColor: "#0E0F0C",
          })}
        >
          <StyledFeather name="plus" size={14} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              fontWeight: 600,
              color: "#FFFFFF",
            }}
          >
            Create New
          </Text>
        </Pressable>
      </View>

      <View style={{ gap: 12 }}>
        {surveys.map((survey) => (
          <SurveyCard key={survey.id} survey={survey} onTakeSurvey={onTakeSurvey} />
        ))}
      </View>
    </View>
  );
};

export default ActiveSurveysSection;
