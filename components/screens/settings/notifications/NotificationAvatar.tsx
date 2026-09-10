import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { NotificationAvatar as NotificationAvatarType } from "./types";

const StyledFeather = withUniwind(Feather);

type NotificationAvatarProps = {
  avatar: NotificationAvatarType;
};

export function NotificationAvatar({ avatar }: NotificationAvatarProps) {
  return (
    <View
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: avatar.bgColor,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {avatar.type === "initials" ? (
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 14,
            fontWeight: "700",
            color: "#FFFFFF",
          }}
        >
          {avatar.initials}
        </Text>
      ) : (
        <StyledFeather name={avatar.iconName} size={20} className="text-white" />
      )}
    </View>
  );
}

export default NotificationAvatar;
