import React from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar } from "@/components/common/charts";
import type { NewHire } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type NewHireItemProps = {
  hire: NewHire;
};

const NewHireItem = ({ hire }: NewHireItemProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: border,
      }}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 16,
          backgroundColor: "rgba(255, 90, 31, 0.10)",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name="user-plus" size={16} color="#FF5A1F" />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 14,
            color: foreground,
          }}
        >
          {hire.name}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
            marginTop: 2,
          }}
        >
          starts {hire.startDate}
        </Text>
      </View>
    </View>
  );
};

type NewHireOnboardingCardProps = {
  hires: NewHire[];
  progress: number;
  onCompleteSetup: () => void;
};

const NewHireOnboardingCard = ({
  hires,
  progress,
  onCompleteSetup,
}: NewHireOnboardingCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 64, 80);
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: border,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              backgroundColor: "rgba(34, 197, 94, 0.10)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="user-plus" size={16} color="#16A34A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              New Hire Onboarding
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              {hires.length} starting this week
            </Text>
          </View>
        </View>
        <StyledFeather name="chevron-right" size={16} color="#8A8A82" />
      </View>

      <View>
        {hires.map((hire) => (
          <NewHireItem key={hire.id} hire={hire} />
        ))}
      </View>

      <View
        style={{
          marginTop: 12,
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: border,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 6,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            Setup Progress
          </Text>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: foreground,
            }}
          >
            {progress}%
          </Text>
        </View>
        <ProgressBar
          progress={progress}
          width={barWidth}
          height={6}
          color="#10B981"
          trackColor="#E3E0D7"
          radius={3}
        />
      </View>

      <Pressable
        onPress={onCompleteSetup}
        hitSlop={6}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            marginTop: 12,
            backgroundColor: "#0E0F0C",
            borderRadius: 10,
            paddingVertical: 8,
            paddingHorizontal: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: "#FFFFFF",
            }}
          >
            Complete Setup
          </Text>
          <StyledFeather name="arrow-right" size={14} color="#FFFFFF" />
        </View>
      </Pressable>
    </View>
  );
};

export default NewHireOnboardingCard;
