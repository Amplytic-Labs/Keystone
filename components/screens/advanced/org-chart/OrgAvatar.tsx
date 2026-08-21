import React from "react";
import { View, Text } from "react-native";

type OrgAvatarProps = {
  initials: string;
  bgColor: string;
  size?: number;
  textColor?: string;
};

const OrgAvatar = ({
  initials,
  bgColor,
  size = 36,
  textColor = "#FFFFFF",
}: OrgAvatarProps) => {
  const isLight = bgColor === "#EBE8E0";
  const finalColor = isLight ? "#0E0F0C" : textColor;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: bgColor,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: Math.round(size * 0.35),
          color: finalColor,
        }}
      >
        {initials}
      </Text>
    </View>
  );
};

export default OrgAvatar;
