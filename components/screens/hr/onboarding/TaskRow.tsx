import React from "react";
import { View, Text, Pressable } from "react-native";
import { ControlField, Checkbox, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { OnboardingTask } from "./data";

const StyledFeather = withUniwind(Feather);

type TaskRowProps = {
  task: OnboardingTask;
  isChecked: boolean;
  onToggle: (id: string, next: boolean) => void;
};

const TaskRow = ({ task, isChecked, onToggle }: TaskRowProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const isLocked = task.status === "locked";
  const isCompleted = task.status === "completed" || isChecked;
  const showBadge =
    task.status === "completed" ||
    (isChecked && task.status !== "in-progress");

  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 20,
        padding: 16,
        opacity: isLocked ? 0.7 : 1,
      }}
    >
      <ControlField
        isSelected={isChecked}
        onSelectedChange={(next: boolean) => onToggle(task.id, next)}
        isDisabled={isLocked || isCompleted}
        animation="disable-all"
        style={{ flexDirection: "row", alignItems: "flex-start", gap: 14 }}
      >
        <ControlField.Indicator variant="checkbox">
          <Checkbox
            isDisabled={isLocked || isCompleted}
            animation="disable-all"
          />
        </ControlField.Indicator>

        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: foreground,
            }}
          >
            {task.title}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {task.description}
          </Text>

          {task.progressLabel && (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: task.status === "in-progress" ? "#FF5A1F" : "#8A8A82",
                marginTop: 4,
              }}
            >
              {task.progressLabel}
            </Text>
          )}

          {isLocked && (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                marginTop: 4,
              }}
            >
              <StyledFeather name="lock" size={12} color="#8A8A82" />
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 11,
                  color: mutedForeground,
                }}
              >
                Available after Day 30
              </Text>
            </View>
          )}
        </View>

        <View style={{ alignSelf: "center", flexShrink: 0 }}>
          {showBadge ? (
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
                {task.badgeText || "Completed"}
              </Text>
            </View>
          ) : task.actionLabel ? (
            <Pressable
              style={({ pressed }) => ({
                opacity: pressed ? 0.85 : 1,
                backgroundColor:
                  task.actionVariant === "primary" ? "#0E0F0C" : "#F4F2EC",
                borderRadius: 12,
                paddingVertical: 8,
                paddingHorizontal: 14,
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 12,
                  color:
                    task.actionVariant === "primary" ? "#FFFFFF" : "#FF5A1F",
                }}
              >
                {task.actionLabel}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </ControlField>
    </View>
  );
};

export default TaskRow;
