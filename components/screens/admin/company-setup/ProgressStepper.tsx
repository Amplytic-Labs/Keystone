import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type ProgressStepperProps = {
  currentStep: number;
  totalSteps: number;
};

const ProgressStepper = ({ currentStep, totalSteps }: ProgressStepperProps) => {
  const items = Array.from({ length: totalSteps }, (_, i) => i + 1);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 8,
        marginBottom: 8,
      }}
    >
      {items.map((stepNum, i) => {
        const isActive = stepNum === currentStep;
        const isCompleted = stepNum < currentStep;
        const isLast = i === items.length - 1;

        return (
          <View
            key={stepNum}
            style={{
              flexDirection: "row",
              alignItems: "center",
              flex: isLast ? 0 : 1,
            }}
          >
            <View
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: isCompleted
                  ? "#FF5A1F"
                  : isActive
                    ? "#0E0F0C"
                    : "#FFFFFF",
                borderWidth: 2,
                borderColor:
                  isCompleted || isActive ? "transparent" : "#E3E0D7",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {isCompleted ? (
                <StyledFeather name="check" size={14} color="#FFFFFF" />
              ) : (
                <Text
                  style={{
                    fontFamily: "Inter-Bold",
                    fontSize: 12,
                    color: isActive ? "#FFFFFF" : "#8A8A82",
                  }}
                >
                  {stepNum}
                </Text>
              )}
            </View>

            {!isLast && (
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor:
                    stepNum < currentStep ? "#FF5A1F" : "#E3E0D7",
                  marginHorizontal: 8,
                  borderRadius: 1,
                }}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};

export default ProgressStepper;
