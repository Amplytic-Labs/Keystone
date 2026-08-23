import React from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar } from "@/components/common/charts";
import type { Challenge } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ChallengeCardProps = {
  challenge: Challenge;
  isActive: boolean;
  onToggle: () => void;
};

const ChallengeCard = ({
  challenge,
  isActive,
  onToggle,
}: ChallengeCardProps) => {
  const mutedForeground = useThemeColor("muted");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 128, 100);
  const remaining =
    challenge.target -
    (typeof challenge.current === "number"
      ? Math.floor(challenge.current)
      : challenge.current);

  return (
    <Pressable
      onPress={onToggle}
      className="bg-surface rounded-2xl p-4"
      style={({ pressed }) => ({ opacity: pressed ? 0.96 : 1 })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: challenge.bgColor,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather
            name={challenge.iconName}
            size={20}
            color={challenge.color}
          />
        </View>
        <View style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 6,
            }}
          >
            <Text
              numberOfLines={1}
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#1F2937",
                flex: 1,
                paddingRight: 8,
              }}
            >
              {challenge.title}
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Bold",
                fontSize: 12,
                color: challenge.color,
              }}
            >
              {Math.round(challenge.progress)}%
            </Text>
          </View>
          <View style={{ marginBottom: 6 }}>
            <ProgressBar
              progress={challenge.progress}
              width={barWidth}
              height={8}
              color={challenge.color}
              trackColor="#F3F4F6"
              radius={4}
            />
          </View>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
            }}
          >
            {typeof challenge.current === "number" && challenge.current % 1 !== 0
              ? challenge.current.toFixed(1)
              : challenge.current}{" "}
            / {challenge.target} {challenge.unit}
          </Text>
        </View>
      </View>
      {isActive && (
        <View
          style={{
            marginTop: 12,
            paddingTop: 12,
            borderTopColor: "#F3F4F6",
            borderTopWidth: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
            }}
          >
            {remaining} {challenge.unit} to go!
          </Text>
          <View
            style={{
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 9999,
              backgroundColor: challenge.bgColor,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: challenge.color,
              }}
            >
              On Track 🎯
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
};

export default ChallengeCard;
