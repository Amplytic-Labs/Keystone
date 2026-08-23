import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type WizardNavProps = {
  canProceed: boolean;
  isLastBeforeComplete: boolean;
  onContinue: () => void;
  onSkip?: () => void;
  canSkip: boolean;
};

const WizardNav = ({
  canProceed,
  isLastBeforeComplete,
  onContinue,
  onSkip,
  canSkip,
}: WizardNavProps) => {
  const mutedForeground = useThemeColor("muted");
  return (
    <View style={{ paddingTop: 20, paddingHorizontal: 24, paddingBottom: 32, gap: 10 }}>
      <Pressable
        onPress={onContinue}
        disabled={!canProceed}
        hitSlop={4}
        style={({ pressed }) => ({
          opacity: !canProceed ? 0.5 : pressed ? 0.9 : 1,
        })}
      >
        <View
          style={{
            width: "100%",
            height: 56,
            backgroundColor: "#0E0F0C",
            borderRadius: 28,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 15,
              color: "#FFFFFF",
              letterSpacing: 0.3,
            }}
          >
            {isLastBeforeComplete ? "Complete Setup" : "Continue"}
          </Text>
          <StyledFeather name="arrow-right" size={18} color="#FFFFFF" />
        </View>
      </Pressable>

      {canSkip && onSkip && (
        <Pressable
          onPress={onSkip}
          hitSlop={4}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View style={{ paddingVertical: 8, alignItems: "center" }}>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 14,
                color: mutedForeground,
              }}
            >
              Skip for now
            </Text>
          </View>
        </Pressable>
      )}
    </View>
  );
};

export default WizardNav;
