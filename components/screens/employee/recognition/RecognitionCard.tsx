import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import RecognitionAvatar from "./RecognitionAvatar";
import { useThemeColor } from "heroui-native";
import {
  RECOGNITION_TYPES,
  type Recognition,
} from "./data";

const StyledFeather = withUniwind(Feather);

type RecognitionCardProps = {
  recognition: Recognition;
  isLiked: boolean;
  onLikeToggle: (id: number) => void;
};

const RecognitionCard = ({
  recognition,
  isLiked,
  onLikeToggle,
}: RecognitionCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const separator = useThemeColor("separator");
  const typeConfig = RECOGNITION_TYPES[recognition.type];
  const likeCount = recognition.likes + (isLiked ? 1 : 0);

  return (
    <View
      className="bg-surface rounded-[18px] p-4"
      style={{ gap: 12 }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          marginBottom: 12,
        }}
      >
        <RecognitionAvatar initials={recognition.from.initials} size={36} />
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: foreground,
              lineHeight: 18,
            }}
          >
            <Text style={{ fontFamily: "Inter-SemiBold" }}>
              {recognition.from.name}
            </Text>
            <Text style={{ color: mutedForeground }}> praised </Text>
            <Text style={{ fontFamily: "Inter-SemiBold" }}>
              {recognition.to.name}
            </Text>
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
              marginTop: 4,
            }}
          >
            {recognition.timeAgo}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 9999,
            backgroundColor: typeConfig.bgColor,
          }}
        >
          <Text style={{ fontSize: 14 }}>{typeConfig.emoji}</Text>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              color: typeConfig.color,
            }}
          >
            {typeConfig.label}
          </Text>
        </View>
      </View>

      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 13,
          color: "#5A5A54",
          lineHeight: 20,
        }}
      >
        {recognition.message}
      </Text>

      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 12,
          borderTopWidth: 1,
          borderTopColor: separator,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {recognition.reactions.map((reaction, idx) => (
            <View
              key={idx}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 9999,
                backgroundColor: background,
              }}
            >
              <Text style={{ fontSize: 12 }}>{reaction.emoji}</Text>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 11,
                  color: "#5A5A54",
                }}
              >
                {reaction.count}
              </Text>
            </View>
          ))}
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
            }}
          >
            <StyledFeather name="star" size={12} color="#FF5A1F" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: accent,
              }}
            >
              +{recognition.points}
            </Text>
          </View>
          <Pressable
            onPress={() => onLikeToggle(recognition.id)}
            hitSlop={4}
            style={({ pressed }) => ({
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 9999,
              backgroundColor: isLiked ? "rgba(239, 68, 68, 0.1)" : "transparent",
              opacity: pressed ? 0.85 : 1,
            })}
          >
            <StyledFeather
              name="heart"
              size={15}
              color={isLiked ? "#EF4444" : "#C4C4BE"}
            />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: isLiked ? "#EF4444" : "#8A8A82",
              }}
            >
              {likeCount}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default RecognitionCard;
