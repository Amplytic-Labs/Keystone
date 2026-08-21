import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { PipelineStep as StepType } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type OffboardingPipelineProps = {
  steps: StepType[];
};

const OffboardingPipeline = ({ steps }: OffboardingPipelineProps) => {
  const foreground = useThemeColor("foreground");
  const accent = useThemeColor("accent");
  return (
    <View style={{ marginHorizontal: 24, marginTop: 16 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            fontWeight: 600,
            color: foreground,
          }}
        >
          Offboarding Pipeline
        </Text>
        <StyledFeather name="clipboard" size={18} color="#8A8A82" />
      </View>

      <View className="bg-surface rounded-[20px] p-4">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;
          const indicatorBg =
            step.status === "completed"
              ? "#22C55E"
              : step.status === "current"
              ? "#FF5A1F"
              : "#E3E0D7";
          const innerDotColor =
            step.status === "current"
              ? "#FFFFFF"
              : step.status === "completed"
              ? "#FFFFFF"
              : "#8A8A82";
          const connectorBg =
            step.status === "completed" ? "#22C55E" : "#E3E0D7";
          const titleColor = step.status === "pending" ? "#8A8A82" : "#0E0F0C";
          const titleWeight = step.status === "current" ? 600 : 500;

          return (
            <View key={step.id}>
              <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 12 }}>
                <View style={{ alignItems: "center", flexShrink: 0 }}>
                  <View
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 12,
                      backgroundColor: indicatorBg,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {step.status === "completed" ? (
                      <StyledFeather name="check" size={14} color="#FFFFFF" />
                    ) : (
                      <View
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 4,
                          backgroundColor: innerDotColor,
                        }}
                      />
                    )}
                  </View>
                  {!isLast && (
                    <View
                      style={{
                        width: 2,
                        height: 24,
                        backgroundColor: connectorBg,
                        marginTop: 4,
                      }}
                    />
                  )}
                </View>

                <View
                  style={{
                    flex: 1,
                    paddingTop: 2,
                    paddingBottom: isLast ? 0 : 20,
                    flexDirection: "row",
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 13,
                      fontWeight: titleWeight,
                      color: titleColor,
                    }}
                  >
                    {step.title}
                  </Text>
                  {step.status === "completed" && (
                    <Text
                      style={{
                        marginLeft: 8,
                        fontFamily: "Inter-SemiBold",
                        fontSize: 11,
                        fontWeight: 600,
                        color: "#22C55E",
                      }}
                    >
                      {"\u2713"} Done
                    </Text>
                  )}
                  {step.status === "current" && (
                    <Text
                      style={{
                        marginLeft: 8,
                        fontFamily: "Inter-SemiBold",
                        fontSize: 11,
                        fontWeight: 600,
                        color: accent,
                      }}
                    >
                      In Progress
                    </Text>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default OffboardingPipeline;
