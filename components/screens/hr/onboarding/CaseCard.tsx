import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import type { OnboardingCaseRow, UserProfileRow } from "./data";
import { initialsFromName, formatDate } from "./data";

const StyledFeather = withUniwind(Feather);

type CaseCardProps = {
  caseRow: OnboardingCaseRow;
  user?: UserProfileRow | null;
  expanded: boolean;
  onToggle: () => void;
  onViewEmployee?: () => void;
};

const CaseCard = ({ caseRow, user, expanded, onToggle, onViewEmployee }: CaseCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  const fullName = user?.full_name || "New Hire";
  const jobTitle = user?.job_title || "—";
  const progress = caseRow.progress_percent || 0;
  const isComplete = caseRow.status === "completed" || progress >= 100;
  const totalTasks = caseRow.total_tasks_count || 0;

  return (
    <Pressable
      onPress={onToggle}
      style={({ pressed }) => ({
        opacity: pressed ? 0.97 : 1,
        backgroundColor: surface,
        borderRadius: 20,
        padding: 16,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 16,
            backgroundColor: isComplete ? "#22C55E" : "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#FFFFFF",
            }}
          >
            {initialsFromName(fullName)}
          </Text>
        </View>

        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 15,
              color: foreground,
            }}
            numberOfLines={1}
          >
            {fullName}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
            numberOfLines={1}
          >
            {jobTitle} · Started {formatDate(caseRow.start_date)}
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 2 }}>
            <View
              style={{
                backgroundColor: isComplete
                  ? "rgba(34, 197, 94, 0.12)"
                  : "rgba(255, 90, 31, 0.12)",
                borderRadius: 6,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  color: isComplete ? "#22C55E" : accent,
                  textTransform: "uppercase",
                }}
              >
                {isComplete ? "Complete" : caseRow.status || "in_progress"}
              </Text>
            </View>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              Day {caseRow.current_day || 0} of {caseRow.total_days || 30}
            </Text>
          </View>
        </View>

        <StyledFeather
          name={expanded ? "chevron-down" : "chevron-right"}
          size={20}
          color="#8A8A82"
        />
      </View>

      <View
        style={{
          marginTop: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 11,
            color: mutedForeground,
          }}
        >
          Progress: {progress}% · {totalTasks} tasks
        </Text>
        <View
          style={{
            flex: 1,
            marginLeft: 12,
            height: 6,
            backgroundColor: "#F4F2EC",
            borderRadius: 9999,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${Math.min(progress, 100)}%`,
              height: "100%",
              backgroundColor: isComplete ? "#22C55E" : "#FF5A1F",
            }}
          />
        </View>
      </View>

      {expanded && (
        <View
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: "#EBE8E0",
            flexDirection: "row",
            gap: 10,
          }}
        >
          {onViewEmployee && (
            <Pressable
              onPress={onViewEmployee}
              style={({ pressed }) => ({
                opacity: pressed ? 0.92 : 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingVertical: 8,
                paddingHorizontal: 12,
                backgroundColor: "#0E0F0C",
                borderRadius: 12,
              })}
            >
              <StyledFeather name="user" size={14} color="#FFFFFF" />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color: "#FFFFFF",
                }}
              >
                View Employee
              </Text>
            </Pressable>
          )}
        </View>
      )}
    </Pressable>
  );
};

export default CaseCard;
