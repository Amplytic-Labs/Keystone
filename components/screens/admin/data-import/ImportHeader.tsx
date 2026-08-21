import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { type Step } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ImportHeaderProps = {
  step: Step;
  onBack: () => void;
};

const ImportHeader = ({ step, onBack }: ImportHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const isComplete = step === "complete";
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 56, paddingBottom: step === "select" ? 8 : 16 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <BackButton onPress={onBack} />
        {step !== "select" && step !== "complete" && (
          <View style={{ flex: 1, marginLeft: 16 }}>
            <StepIndicator step={step} />
          </View>
        )}
      </View>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 28,
          color: foreground,
          marginTop: step === "select" ? 16 : 0,
          marginBottom: 4,
          lineHeight: 34,
        }}
      >
        {isComplete ? "Import Complete!" : "Import Data"}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 14,
          color: mutedForeground,
        }}
      >
        {isComplete ? "Your data has been successfully imported" : "Migrate your existing data in minutes"}
      </Text>
    </View>
  );
};

const STEPS_ORDER: Step[] = ["select", "upload", "preview", "summary"];

const StepIndicator = ({ step }: { step: Step }) => {
  const currentIndex = STEPS_ORDER.indexOf(step);
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      {STEPS_ORDER.map((s, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <View key={s} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: index <= currentIndex ? "#FF5A1F" : "#E3E0D7",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isCompleted ? (
                <StyledFeather name="check-circle" size={14} color="#FFFFFF" />
              ) : (
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: isCurrent ? "#FFFFFF" : "#8A8A82",
                  }}
                >
                  {index + 1}
                </Text>
              )}
            </View>
            {index < STEPS_ORDER.length - 1 && (
              <View
                style={{
                  width: 32,
                  height: 2,
                  backgroundColor: index < currentIndex ? "#FF5A1F" : "#E3E0D7",
                }}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};

export default ImportHeader;
