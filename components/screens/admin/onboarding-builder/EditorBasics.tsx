import React from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Switch, useThemeColor } from "heroui-native";
import { DEPARTMENTS } from "./data";

const StyledFeather = withUniwind(Feather);

type EditorHeaderProps = {
  title: string;
  subtitle: string;
  onBack: () => void;
  onPreview: () => void;
};

const EditorHeader = ({ title, subtitle, onBack, onPreview }: EditorHeaderProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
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

        <Pressable
          onPress={onPreview}
          style={({ pressed }) => ({
            backgroundColor: background,
            borderWidth: 1,
            borderColor: border,
            borderRadius: 10,
            paddingVertical: 8,
            paddingHorizontal: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="eye" size={14} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            Preview
          </Text>
        </Pressable>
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
        {title}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 14,
          color: mutedForeground,
        }}
      >
        {subtitle}
      </Text>
    </View>
  );
};

type EditorStepIndicatorProps = {
  current: "basic" | "tasks" | "documents" | "automation";
  onSelect: (step: "basic" | "tasks" | "documents" | "automation") => void;
  onPreview: () => void;
};

const STEPS_LIST: { key: "basic" | "tasks" | "documents" | "automation"; label: string; num: number }[] = [
  { key: "basic", label: "Basic Info", num: 1 },
  { key: "tasks", label: "Tasks", num: 2 },
  { key: "documents", label: "Documents", num: 3 },
  { key: "automation", label: "Automation", num: 4 },
];

const EditorStepIndicator = ({ current, onSelect, onPreview }: EditorStepIndicatorProps) => {
  const background = useThemeColor("background");

  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        marginHorizontal: 24,
        marginTop: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: surface,
        borderRadius: 14,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderColor: border,
      }}
    >
      {STEPS_LIST.map((step, idx) => {
        const isActive = current === step.key;
        return (
          <Pressable
            key={step.key}
            onPress={() => onSelect(step.key)}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingVertical: 8,
              paddingHorizontal: 10,
              borderRadius: 10,
              backgroundColor: isActive ? "#FF5A1F" : "transparent",
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: isActive ? "rgba(255, 255, 255, 0.2)" : "#E3E0D7",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: isActive ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {step.num}
              </Text>
            </View>
            {idx < 2 ? (
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 12,
                  color: isActive ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {step.label}
              </Text>
            ) : null}
          </Pressable>
        );
      })}
      <Pressable
        onPress={onPreview}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingVertical: 8,
          paddingHorizontal: 14,
          borderRadius: 10,
          backgroundColor: background,
          borderWidth: 1,
          borderColor: border,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="eye" size={14} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: mutedForeground,
          }}
        >
          Preview
        </Text>
      </Pressable>
    </View>
  );
};

type BasicInfoStepProps = {
  templateName: string;
  onTemplateNameChange: (value: string) => void;
  selectedDepartments: string[];
  onToggleDepartment: (dept: string) => void;
  duration: number;
  onDurationChange: (value: number) => void;
  preBoardingEnabled: boolean;
  onTogglePreBoarding: (value: boolean) => void;
};

const BasicInfoStep = ({
  templateName,
  onTemplateNameChange,
  selectedDepartments,
  onToggleDepartment,
  duration,
  onDurationChange,
  preBoardingEnabled,
  onTogglePreBoarding,
}: BasicInfoStepProps) => {
  const surfaceTertiary = useThemeColor("surface-tertiary");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ marginHorizontal: 24, marginTop: 20, gap: 20 }}>
      <View style={{ gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
          }}
        >
          Template Name *
        </Text>
        <TextInput
          value={templateName}
          onChangeText={onTemplateNameChange}
          placeholder="e.g., Engineering Onboarding"
          placeholderTextColor="#C4C4BE"
          style={{
            width: "100%",
            backgroundColor: surface,
            borderRadius: 14,
            paddingVertical: 14,
            paddingHorizontal: 16,
            borderWidth: 1,
            borderColor: border,
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: foreground,
          }}
        />
      </View>

      <View style={{ gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
          }}
        >
          Target Department(s)
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {DEPARTMENTS.slice(0, 6).map((dept) => {
            const isSelected = selectedDepartments.includes(dept);
            return (
              <Pressable
                key={dept}
                onPress={() => onToggleDepartment(dept)}
                style={{
                  paddingVertical: 8,
                  paddingHorizontal: 14,
                  borderRadius: 10,
                  backgroundColor: isSelected ? "#FF5A1F" : "#FFFFFF",
                  borderWidth: isSelected ? 0 : 1,
                  borderColor: border,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 12,
                    color: isSelected ? "#FFFFFF" : "#8A8A82",
                  }}
                >
                  {dept}
                </Text>
              </Pressable>
            );
          })}
          <View
            style={{
              paddingVertical: 8,
              paddingHorizontal: 14,
              borderRadius: 10,
              backgroundColor: surface,
              borderWidth: 1,
              borderStyle: "dashed",
              borderColor: border,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              + More
            </Text>
          </View>
        </View>
      </View>

      <View style={{ gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
          }}
        >
          Default Duration (days)
        </Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
          <View
            style={{
              flex: 1,
              height: 6,
              backgroundColor: surfaceTertiary,
              borderRadius: 3,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                width: `${(duration / 90) * 100}%`,
                height: "100%",
                backgroundColor: "#FF5A1F",
                borderRadius: 3,
              }}
            />
          </View>
          <Pressable
            onPress={() => onDurationChange(Math.max(1, duration - 1))}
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
            <StyledFeather name="minus" size={14} color="#8A8A82" />
          </Pressable>
          <View
            style={{
              backgroundColor: "#0E0F0C",
              borderRadius: 10,
              paddingVertical: 8,
              paddingHorizontal: 14,
              minWidth: 60,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 16,
                color: "#FFFFFF",
              }}
            >
              {duration}
            </Text>
          </View>
          <Pressable
            onPress={() => onDurationChange(Math.min(90, duration + 1))}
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
            <StyledFeather name="plus" size={14} color="#8A8A82" />
          </Pressable>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>1 day</Text>
          <Text style={{ fontFamily: "Inter-Regular", fontSize: 11, color: mutedForeground }}>90 days</Text>
        </View>
      </View>

      <View
        style={{
          backgroundColor: surface,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: border,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: preBoardingEnabled ? "rgba(139, 92, 246, 0.1)" : "#F4F2EC",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="clock" size={18} color={preBoardingEnabled ? "#8B5CF6" : "#8A8A82"} />
          </View>
          <View style={{ gap: 2, flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              Enable Pre-boarding
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              Include tasks before Day 1
            </Text>
          </View>
        </View>
        <Switch
          isSelected={preBoardingEnabled}
          onSelectedChange={onTogglePreBoarding}
          className="w-[44px] h-[26px]"
        >
          <Switch.Thumb className="w-[20px] h-[20px]" />
        </Switch>
      </View>

      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          padding: 16,
          gap: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: "#FFFFFF",
          }}
        >
          Quick Start Options
        </Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderRadius: 12,
              paddingVertical: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <StyledFeather name="copy" size={14} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: "#FFFFFF",
              }}
            >
              From Existing
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => ({
              flex: 1,
              backgroundColor: "rgba(255, 255, 255, 0.1)",
              borderRadius: 12,
              paddingVertical: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <StyledFeather name="zap" size={14} color="#FF5A1F" />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: "#FFFFFF",
              }}
            >
              AI Generate
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export { EditorHeader, EditorStepIndicator, BasicInfoStep };
