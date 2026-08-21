import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Switch, useThemeColor } from "heroui-native";
import {
  type DocumentRequirement,
  type AutomationRule,
  type Task,
  type TaskPhase,
  PHASES,
  getPhaseColor,
  getPhaseLabel,
} from "./data";

const StyledFeather = withUniwind(Feather);

type DocumentsStepProps = {
  documents: DocumentRequirement[];
  onToggleRequired: (id: string) => void;
  onToggleExpiry: (id: string) => void;
  onAddDocument: () => void;
};

const DocumentsStep = ({
  documents,
  onToggleRequired,
  onToggleExpiry,
  onAddDocument,
}: DocumentsStepProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ marginHorizontal: 24, marginTop: 20, gap: 16 }}>
      <View
        style={{
          backgroundColor: "rgba(59, 130, 246, 0.08)",
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        <View style={{ marginTop: 2 }}>
          <StyledFeather name="folder" size={18} color="#3B82F6" />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#3B82F6",
            }}
          >
            Document Requirements
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            Configure which documents new hires must submit during onboarding.
          </Text>
        </View>
      </View>

      <ScrollView style={{ maxHeight: 480 }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: 10, paddingRight: 4 }}>
          {documents.map((doc) => (
            <View
              key={doc.id}
              style={{
                backgroundColor: surface,
                borderRadius: 14,
                paddingVertical: 14,
                paddingHorizontal: 16,
                borderWidth: doc.required ? 1 : 1,
                borderColor: doc.required ? "rgba(255, 90, 31, 0.2)" : "#E3E0D7",
                flexDirection: "row",
                alignItems: "center",
                gap: 14,
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: doc.required ? "rgba(255, 90, 31, 0.1)" : "#F4F2EC",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name="file-text" size={18} color={doc.required ? "#FF5A1F" : "#8A8A82"} />
              </View>

              <View style={{ flex: 1, gap: 4, minWidth: 0 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 }}>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 14,
                      color: foreground,
                      flexShrink: 1,
                    }}
                    numberOfLines={1}
                  >
                    {doc.name}
                  </Text>
                  {doc.conditional ? (
                    <View
                      style={{
                        backgroundColor: "rgba(245, 158, 11, 0.1)",
                        paddingVertical: 2,
                        paddingHorizontal: 8,
                        borderRadius: 6,
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-Medium",
                          fontSize: 10,
                          color: "#F59E0B",
                        }}
                      >
                        Conditional
                      </Text>
                    </View>
                  ) : null}
                </View>
                {doc.conditional ? (
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 11,
                      color: mutedForeground,
                    }}
                  >
                    {doc.conditional}
                  </Text>
                ) : null}
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                <View style={{ alignItems: "center", gap: 2 }}>
                  <Pressable onPress={() => onToggleExpiry(doc.id)} hitSlop={8}>
                    <StyledFeather
                      name={doc.expiryTracking ? "lock" : "unlock"}
                      size={14}
                      color={doc.expiryTracking ? "#22C55E" : "#D1D1CA"}
                    />
                  </Pressable>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 9,
                      color: mutedForeground,
                    }}
                  >
                    Expiry
                  </Text>
                </View>
                <Switch
                  isSelected={doc.required}
                  onSelectedChange={() => onToggleRequired(doc.id)}
                  className="w-[44px] h-[26px]"
                >
                  <Switch.Thumb className="w-[20px] h-[20px]" />
                </Switch>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>

      <Pressable
        onPress={onAddDocument}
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
        <StyledFeather name="plus" size={18} color="#3B82F6" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#3B82F6",
          }}
        >
          Add Document Requirement
        </Text>
      </Pressable>
    </View>
  );
};

type AutomationStepProps = {
  rules: AutomationRule[];
  onToggleRule: (id: string) => void;
  reminderInterval: string;
  onSelectReminderInterval: (interval: string) => void;
  maxReminders: number;
  onMaxRemindersChange: (value: number) => void;
};

const AutomationStep = ({
  rules,
  onToggleRule,
  reminderInterval,
  onSelectReminderInterval,
  maxReminders,
  onMaxRemindersChange,
}: AutomationStepProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ marginHorizontal: 24, marginTop: 20, gap: 16 }}>
      <View
        style={{
          backgroundColor: "rgba(139, 92, 246, 0.08)",
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 12,
        }}
      >
        <View style={{ marginTop: 2 }}>
          <StyledFeather name="zap" size={18} color="#8B5CF6" />
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#8B5CF6",
            }}
          >
            Smart Automation
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            Configure automatic actions to streamline your onboarding process.
          </Text>
        </View>
      </View>

      <View style={{ gap: 10 }}>
        {rules.map((rule) => (
          <View
            key={rule.id}
            style={{
              backgroundColor: rule.enabled ? "#FFFFFF" : "#FAFAF8",
              borderRadius: 14,
              padding: 16,
              borderWidth: rule.enabled ? 1 : 1,
              borderColor: rule.enabled ? "#E3E0D7" : "#F0EDE6",
              opacity: rule.enabled ? 1 : 0.7,
              flexDirection: "row",
              alignItems: "center",
              gap: 14,
            }}
          >
            <View
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                backgroundColor: rule.enabled ? "rgba(139, 92, 246, 0.1)" : "#F4F2EC",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather
                name={rule.iconName}
                size={16}
                color={rule.enabled ? "#8B5CF6" : "#8A8A82"}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: foreground,
                }}
              >
                {rule.name}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: mutedForeground,
                }}
              >
                {rule.description}
              </Text>
            </View>
            <Switch
              isSelected={rule.enabled}
              onSelectedChange={() => onToggleRule(rule.id)}
              className="w-[44px] h-[26px]"
            >
              <Switch.Thumb className="w-[20px] h-[20px]" />
            </Switch>
          </View>
        ))}
      </View>

      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          padding: 18,
          gap: 14,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          Reminder Settings
        </Text>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: "rgba(255, 255, 255, 0.7)",
            }}
          >
            Reminder Interval
          </Text>
          <View style={{ flexDirection: "row", gap: 6 }}>
            {["Daily", "Every 3 Days", "Weekly"].map((interval) => {
              const isSelected = interval === reminderInterval;
              return (
                <Pressable
                  key={interval}
                  onPress={() => onSelectReminderInterval(interval)}
                  style={{
                    paddingVertical: 8,
                    paddingHorizontal: 12,
                    borderRadius: 8,
                    backgroundColor: isSelected ? "#FF5A1F" : "rgba(255, 255, 255, 0.1)",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 11,
                      color: isSelected ? "#FFFFFF" : "rgba(255, 255, 255, 0.6)",
                    }}
                  >
                    {interval}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: "rgba(255, 255, 255, 0.7)",
            }}
          >
            Max Reminders per Task
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <Pressable
              onPress={() => onMaxRemindersChange(Math.max(1, maxReminders - 1))}
              style={({ pressed }) => ({
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <StyledFeather name="minus" size={14} color="rgba(255, 255, 255, 0.6)" />
            </Pressable>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 18,
                color: "#FFFFFF",
                minWidth: 24,
                textAlign: "center",
              }}
            >
              {maxReminders}
            </Text>
            <Pressable
              onPress={() => onMaxRemindersChange(Math.min(10, maxReminders + 1))}
              style={({ pressed }) => ({
                width: 28,
                height: 28,
                borderRadius: 8,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <StyledFeather name="plus" size={14} color="rgba(255, 255, 255, 0.6)" />
            </Pressable>
          </View>
        </View>
      </View>
    </View>
  );
};

type PreviewBodyProps = {
  templateName: string;
  duration: number;
  tasks: Task[];
  preBoardingEnabled: boolean;
};

const PreviewBody = ({
  templateName,
  duration,
  tasks,
  preBoardingEnabled,
}: PreviewBodyProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const visiblePhases = PHASES.filter((p) => (p === "preboarding" ? preBoardingEnabled : true));
  return (
    <View>
      <View
        style={{
          marginHorizontal: 24,
          marginTop: 20,
          backgroundColor: "#0E0F0C",
          borderRadius: 24,
          padding: 24,
          flexDirection: "row",
          alignItems: "center",
          gap: 16,
        }}
      >
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: 20,
            backgroundColor: "#FF5A1F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 22,
              color: "#FFFFFF",
            }}
          >
            JD
          </Text>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 17,
              color: "#FFFFFF",
            }}
          >
            Jane Doe
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: accent,
            }}
          >
            Software Engineer • Starting March 25
          </Text>
        </View>
        <View
          style={{
            backgroundColor: "rgba(255, 255, 255, 0.1)",
            borderRadius: 12,
            paddingVertical: 8,
            paddingHorizontal: 12,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 18,
              color: "#FFFFFF",
            }}
          >
            Day 1
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 10,
              color: "rgba(255, 255, 255, 0.6)",
            }}
          >
            of {duration}
          </Text>
        </View>
      </View>

      <View style={{ marginHorizontal: 24, marginTop: 16 }}>
        <View
          style={{
            width: "100%",
            height: 8,
            backgroundColor: "#0E0F0C",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: "0%",
              height: "100%",
              backgroundColor: "#FF5A1F",
              borderRadius: 4,
            }}
          />
        </View>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            marginTop: 8,
            textAlign: "right",
          }}
        >
          0 of {tasks.length} tasks completed
        </Text>
      </View>

      <View style={{ marginHorizontal: 24, marginTop: 20, gap: 16 }}>
        {visiblePhases.map((phase) => {
          const phaseTasks = tasks.filter((t) => t.phase === phase);
          if (phaseTasks.length === 0) return null;
          const phaseColor = getPhaseColor(phase);
          return (
            <View key={phase}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: phaseColor,
                  }}
                />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: mutedForeground,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  {getPhaseLabel(phase)}
                </Text>
              </View>
              <View style={{ gap: 8 }}>
                {phaseTasks.map((task) => (
                  <View
                    key={task.id}
                    style={{
                      backgroundColor: surface,
                      borderRadius: 14,
                      paddingVertical: 14,
                      paddingHorizontal: 16,
                      borderWidth: 1,
                      borderColor: border,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 12,
                    }}
                  >
                    <StyledFeather name="circle" size={18} color="#D1D1CA" />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text
                        style={{
                          fontFamily: "Inter-Medium",
                          fontSize: 13,
                          color: foreground,
                        }}
                      >
                        {task.name}
                      </Text>
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 11,
                          color: mutedForeground,
                        }}
                      >
                        {task.timing}
                      </Text>
                    </View>
                    {task.required && (
                      <View
                        style={{
                          backgroundColor: "rgba(255, 90, 31, 0.1)",
                          paddingVertical: 4,
                          paddingHorizontal: 8,
                          borderRadius: 6,
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "Inter-SemiBold",
                            fontSize: 10,
                            color: accent,
                          }}
                        >
                          Required
                        </Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

type BottomNavProps = {
  isLastStep: boolean;
  isFirstStep: boolean;
  onBack: () => void;
  onContinue: () => void;
};

const BottomNav = ({ isLastStep, isFirstStep, onBack, onContinue }: BottomNavProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderTopWidth: 1,
        borderTopColor: border,
        paddingVertical: 16,
        paddingHorizontal: 24,
        paddingBottom: 28,
        flexDirection: "row",
        gap: 12,
      }}
    >
      <Pressable
        onPress={onBack}
        style={({ pressed }) => ({
          flex: 1,
          backgroundColor: background,
          borderWidth: 1,
          borderColor: border,
          borderRadius: 14,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="chevron-left" size={16} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          {isFirstStep ? "Cancel" : "Back"}
        </Text>
      </Pressable>
      <Pressable
        onPress={onContinue}
        style={({ pressed }) => ({
          flex: 1.5,
          backgroundColor: "#FF5A1F",
          borderRadius: 14,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: pressed ? 0.92 : 1,
          shadowColor: "#FF5A1F",
          shadowOpacity: 0.3,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        })}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          {isLastStep ? "Save Template" : "Continue"}
        </Text>
        <StyledFeather name="arrow-right" size={16} color="#FFFFFF" />
      </Pressable>
    </View>
  );
};

type PreviewBottomNavProps = {
  onBack: () => void;
  onTestRun: () => void;
};

const PreviewBottomNav = ({ onBack, onTestRun }: PreviewBottomNavProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderTopWidth: 1,
        borderTopColor: border,
        paddingVertical: 16,
        paddingHorizontal: 24,
        paddingBottom: 28,
        flexDirection: "row",
        gap: 12,
      }}
    >
      <Pressable
        onPress={onBack}
        style={({ pressed }) => ({
          flex: 1,
          backgroundColor: background,
          borderWidth: 1,
          borderColor: border,
          borderRadius: 14,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="settings" size={16} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          Back to Editor
        </Text>
      </Pressable>
      <Pressable
        onPress={onTestRun}
        style={({ pressed }) => ({
          flex: 1,
          backgroundColor: "#FF5A1F",
          borderRadius: 14,
          paddingVertical: 14,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: pressed ? 0.92 : 1,
          shadowColor: "#FF5A1F",
          shadowOpacity: 0.3,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 2 },
          elevation: 2,
        })}
      >
        <StyledFeather name="play" size={16} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          Test Run
        </Text>
      </Pressable>
    </View>
  );
};

type PreviewHeaderProps = {
  templateName: string;
  onBack: () => void;
};

const PreviewHeader = ({ templateName, onBack }: PreviewHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 56, paddingBottom: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Pressable
          onPress={onBack}
          style={({ pressed }) => ({
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: surface,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.08,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 1,
          })}
        >
          <StyledFeather name="chevron-left" size={18} color="#0E0F0C" />
        </Pressable>

        <View
          style={{
            backgroundColor: "rgba(34, 197, 94, 0.1)",
            paddingVertical: 6,
            paddingHorizontal: 12,
            borderRadius: 20,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <StyledFeather name="eye" size={14} color="#22C55E" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: "#22C55E",
            }}
          >
            Preview Mode
          </Text>
        </View>
      </View>

      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 26,
          color: foreground,
          marginTop: 16,
          marginBottom: 4,
          lineHeight: 31,
        }}
      >
        {templateName || "Employee View"}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 14,
          color: mutedForeground,
        }}
      >
        What your new hire will see
      </Text>
    </View>
  );
};

export {
  DocumentsStep,
  AutomationStep,
  PreviewBody,
  BottomNav,
  PreviewBottomNav,
  PreviewHeader,
};
