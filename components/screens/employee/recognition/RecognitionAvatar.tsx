import React from "react";
import { View, Text } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type RecognitionAvatarProps = {
  initials: string;
  size?: number;
};

const RecognitionAvatar = ({
  initials,
  size = 40,
}: RecognitionAvatarProps) => {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        overflow: "hidden",
      }}
    >
      <LinearGradient
        colors={["#FF5A1F", "#FF8A5C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: Math.round(size * 0.4),
            color: "#FFFFFF",
          }}
        >
          {initials}
        </Text>
      </LinearGradient>
    </View>
  );
};

export default RecognitionAvatar;
