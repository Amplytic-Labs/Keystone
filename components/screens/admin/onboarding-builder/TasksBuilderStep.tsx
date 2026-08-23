import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";
import {
  PHASES,
  getPhaseColor,
  getPhaseLabel,
  getTaskTypeColor,
  getTaskTypeIcon,
  TASK_TYPE_OPTIONS,
  type Task,
  type TaskPhase,
} from "./data";

const StyledFeather = withUniwind(Feather);

type TasksBuilderStepProps = {
  tasks: Task[];
  expandedPhases: TaskPhase[];
  showAddTaskMenu: boolean;
  onTogglePhase: (phase: TaskPhase) => void;
  onToggleRequired: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onToggleAddMenu: () => void;
  onAddTask: (type: Task["type"]) => void;
  onCloseAddMenu: () => void;
};

const TasksBuilderStep = ({
  tasks,
  expandedPhases,
  showAddTaskMenu,
  onTogglePhase,
  onToggleRequired,
  onDeleteTask,
  onToggleAddMenu,
  onAddTask,
  onCloseAddMenu,
}: TasksBuilderStepProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const requiredCount = tasks.filter((t) => t.required).length;

  return (
    <View style={{ marginHorizontal: 24, marginTop: 20, gap: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <View
            style={{
              backgroundColor: surface,
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 14,
              borderWidth: 1,
              borderColor: border,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <StyledFeather name="clipboard" size={14} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                color: foreground,
              }}
            >
              {tasks.length}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              Total Tasks
            </Text>
          </View>
          <View
            style={{
              backgroundColor: "rgba(255, 90, 31, 0.1)",
              borderRadius: 12,
              paddingVertical: 10,
              paddingHorizontal: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            }}
          >
            <StyledFeather name="alert-circle" size={14} color="#FF5A1F" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                color: accent,
              }}
            >
              {requiredCount}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: accent,
              }}
            >
              Required
            </Text>
          </View>
        </View>
      </View>

      <ScrollView style={{ maxHeight: 460 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 12, paddingRight: 4 }}>
          {PHASES.map((phase) => {
            const phaseTasks = tasks.filter((t) => t.phase === phase);
            const isExpanded = expandedPhases.includes(phase);
            const phaseColor = getPhaseColor(phase);

            return (
              <View
                key={phase}
                style={{
                  backgroundColor: surface,
                  borderRadius: 16,
                  borderWidth: 1,
                  borderColor: border,
                  overflow: "hidden",
                }}
              >
                <Pressable
                  onPress={() => onTogglePhase(phase)}
                  style={({ pressed }) => ({
                    paddingVertical: 14,
                    paddingHorizontal: 16,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderBottomWidth: isExpanded ? 1 : 0,
                    borderBottomColor: border,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: phaseColor,
                      }}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 13,
                        color: foreground,
                        flexShrink: 1,
                      }}
                      numberOfLines={1}
                    >
                      {getPhaseLabel(phase)}
                    </Text>
                    <View
                      style={{
                        backgroundColor: background,
                        paddingVertical: 2,
                        paddingHorizontal: 8,
                        borderRadius: 8,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 11,
                          color: mutedForeground,
                        }}
                      >
                        {phaseTasks.length} tasks
                      </Text>
                    </View>
                  </View>
                  <StyledFeather
                    name={isExpanded ? "chevron-up" : "chevron-down"}
                    size={16}
                    color="#8A8A82"
                  />
                </Pressable>

                {isExpanded && (
                  <View style={{ gap: 8, padding: 12 }}>
                    {phaseTasks.map((task, index) => {
                      const taskColor = getTaskTypeColor(task.type);
                      const taskIcon = getTaskTypeIcon(task.type);
                      return (
                        <View
                          key={task.id}
                          style={{
                            backgroundColor: task.required ? "rgba(255, 90, 31, 0.03)" : "#FAFAF8",
                            borderRadius: 12,
                            paddingVertical: 12,
                            paddingHorizontal: 14,
                            borderWidth: task.required ? 1 : 1,
                            borderColor: task.required ? "rgba(255, 90, 31, 0.15)" : "#F0EDE6",
                            flexDirection: "row",
                            alignItems: "center",
                            gap: 12,
                          }}
                        >
                          <StyledFeather name="more-vertical" size={14} color="#D1D1CA" />

                          <View
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              backgroundColor: background,
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            <Text
                              style={{
                                fontFamily: "SpaceGrotesk-Bold",
                                fontSize: 11,
                                color: mutedForeground,
                              }}
                            >
                              {index + 1}
                            </Text>
                          </View>

                          <Pressable onPress={() => onToggleRequired(task.id)} hitSlop={8}>
                            <StyledFeather
                              name={task.required ? "check-square" : "square"}
                              size={18}
                              color={task.required ? "#FF5A1F" : "#D1D1CA"}
                            />
                          </Pressable>

                          <View style={{ flex: 1, gap: 4, minWidth: 0 }}>
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                              <StyledFeather name={taskIcon} size={14} color={taskColor} />
                              <Text
                                style={{
                                  fontFamily: "Inter-SemiBold",
                                  fontSize: 13,
                                  color: foreground,
                                }}
                                numberOfLines={1}
                              >
                                {task.name}
                              </Text>
                            </View>
                            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                              {task.description ? (
                                <Text
                                  style={{
                                    fontFamily: "Inter-Regular",
                                    fontSize: 11,
                                    color: mutedForeground,
                                  }}
                                  numberOfLines={1}
                                >
                                  {task.description}
                                </Text>
                              ) : null}
                              <View
                                style={{
                                  backgroundColor: `${phaseColor}10`,
                                  paddingVertical: 2,
                                  paddingHorizontal: 6,
                                  borderRadius: 4,
                                }}
                              >
                                <Text
                                  style={{
                                    fontFamily: "Inter-Medium",
                                    fontSize: 11,
                                    color: phaseColor,
                                  }}
                                >
                                  {task.timing}
                                </Text>
                              </View>
                            </View>
                          </View>

                          <Pressable
                            onPress={() => onDeleteTask(task.id)}
                            hitSlop={8}
                            style={({ pressed }) => ({
                              width: 28,
                              height: 28,
                              borderRadius: 8,
                              alignItems: "center",
                              justifyContent: "center",
                              opacity: pressed ? 1 : 0.5,
                            })}
                          >
                            <StyledFeather name="x" size={14} color="#EF4444" />
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
        </View>
      </ScrollView>

      <View>
        <Pressable
          onPress={onToggleAddMenu}
          style={({ pressed }) => ({
            width: "100%",
            backgroundColor: surface,
            borderWidth: 2,
            borderColor: border,
            borderStyle: "dashed",
            borderRadius: 14,
            paddingVertical: 14,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="plus" size={18} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: accent,
            }}
          >
            Add Task
          </Text>
        </Pressable>

        {showAddTaskMenu && (
          <View
            style={{
              marginTop: 8,
              backgroundColor: surface,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: border,
              shadowColor: "#0E0F0C",
              shadowOpacity: 0.12,
              shadowRadius: 32,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
              overflow: "hidden",
            }}
          >
            <View style={{ padding: 12, gap: 4 }}>
              {TASK_TYPE_OPTIONS.map((option) => (
                <Pressable
                  key={option.type}
                  onPress={() => onAddTask(option.type)}
                  style={({ pressed }) => ({
                    paddingVertical: 12,
                    paddingHorizontal: 14,
                    borderRadius: 10,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 12,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <View
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 8,
                      backgroundColor: `${option.color}15`,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <StyledFeather name={option.iconName} size={14} color={option.color} />
                  </View>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 13,
                      color: foreground,
                      flex: 1,
                    }}
                  >
                    {option.label}
                  </Text>
                  <StyledFeather name="chevron-right" size={14} color="#D1D1CA" />
                </Pressable>
              ))}
            </View>
            <Pressable
              onPress={onCloseAddMenu}
              style={({ pressed }) => ({
                paddingVertical: 12,
                backgroundColor: background,
                borderTopWidth: 1,
                borderTopColor: border,
                alignItems: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 13,
                  color: mutedForeground,
                }}
              >
                Cancel
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
};

export default TasksBuilderStep;
