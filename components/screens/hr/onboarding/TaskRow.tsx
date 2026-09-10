import React from "react";
import { View, Text, Pressable } from "react-native";
import { ControlField, Checkbox, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { OnboardingTaskRow } from "./data";
import { phaseLabel, taskTypeLabel, formatDate } from "./data";

const StyledFeather = withUniwind(Feather);

type TaskRowProps = {
  task: OnboardingTaskRow;
  isComplete: boolean;
  canManage: boolean;
  onToggle: () => void;
  onSkip?: () => void;
};

const TaskRow = ({ task, isComplete, canManage, onToggle, onSkip }: TaskRowProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");
  const isSkipped = task.status === "skipped";
  const isOverdue =
    task.status === "pending" && !!task.due_date && new Date(task.due_date).getTime() < Date.now();
  const isLocked = false;

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 20,
        padding: 16,
        opacity: isLocked ? 0.7 : 1,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 14 }}>
        <ControlField
          isSelected={isComplete}
          onSelectedChange={(next: boolean) => {
            if (next) onToggle();
          }}
          isDisabled={isLocked || !canManage}
          animation="disable-all"
          style={{ paddingTop: 2 }}
        >
          <ControlField.Indicator variant="checkbox">
            <Checkbox
              isDisabled={isLocked || !canManage}
              animation="disable-all"
            />
          </ControlField.Indicator>
        </ControlField>

        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
                flexShrink: 1,
              }}
            >
              {task.title}
            </Text>
            <View
              style={{
                backgroundColor: "rgba(107, 114, 128, 0.1)",
                borderRadius: 6,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 9,
                  color: mutedForeground,
                  textTransform: "uppercase",
                }}
              >
                {phaseLabel(task.phase)}
              </Text>
            </View>
            {task.is_required && (
              <View
                style={{
                  backgroundColor: "rgba(255, 90, 31, 0.1)",
                  borderRadius: 6,
                  paddingHorizontal: 6,
                  paddingVertical: 2,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 9,
                    color: accent,
                    textTransform: "uppercase",
                  }}
                >
                  Required
                </Text>
              </View>
            )}
          </View>
          {task.description ? (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
                lineHeight: 16,
              }}
            >
              {task.description}
            </Text>
          ) : null}

          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginTop: 2 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <StyledFeather name="clock" size={11} color="#8A8A82" />
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: isOverdue ? "#EF4444" : mutedForeground,
                }}
              >
                Due {formatDate(task.due_date)}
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
                {taskTypeLabel(task.task_type)}
              </Text>
            </View>
          </View>

          {isOverdue && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
              }}
            >
              <StyledFeather name="alert-circle" size={12} color="#EF4444" />
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: "#EF4444",
                }}
              >
                Overdue
              </Text>
            </View>
          )}

          {isSkipped && (
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: "#F59E0B",
                marginTop: 4,
              }}
            >
              Skipped
            </Text>
          )}
        </View>

        <View style={{ alignSelf: "flex-start", flexShrink: 0 }}>
          {isComplete ? (
            <View
              style={{
                backgroundColor: "rgba(34, 197, 94, 0.1)",
                borderRadius: 12,
                paddingVertical: 4,
                paddingHorizontal: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: "#22C55E",
                }}
              >
                Completed
              </Text>
            </View>
          ) : canManage && !isSkipped && onSkip ? (
            <Pressable
              onPress={onSkip}
              style={({ pressed }) => ({
                opacity: pressed ? 0.85 : 1,
                backgroundColor: "#F4F2EC",
                borderRadius: 12,
                paddingVertical: 6,
                paddingHorizontal: 12,
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                Skip
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
};

export default TaskRow;
