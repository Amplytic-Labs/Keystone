import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { WellnessResource } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ResourceCardProps = {
  resource: WellnessResource;
};

const ResourceCard = ({ resource }: ResourceCardProps) => {
  const mutedForeground = useThemeColor("muted");
  return (
    <Pressable
      className="bg-surface rounded-2xl p-4"
      style={({ pressed }) => ({ opacity: pressed ? 0.96 : 1 })}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 12,
          backgroundColor: resource.bgColor,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 12,
        }}
      >
        <StyledFeather
          name={resource.iconName}
          size={20}
          color={resource.color}
        />
      </View>
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 14,
          color: "#1F2937",
          marginBottom: 4,
          lineHeight: 18,
        }}
      >
        {resource.title}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 11,
          color: mutedForeground,
          lineHeight: 14,
        }}
      >
        {resource.description}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 4,
          marginTop: 8,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 12,
            color: resource.color,
          }}
        >
          Learn More
        </Text>
        <StyledFeather name="arrow-right" size={12} color={resource.color} />
      </View>
    </Pressable>
  );
};

export default ResourceCard;
