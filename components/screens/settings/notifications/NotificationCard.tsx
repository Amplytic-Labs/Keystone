import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { NotificationAvatar } from "./NotificationAvatar";
import { ActionButton } from "./ActionButton";
import type { Notification } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type NotificationCardProps = {
  notification: Notification;
  showActions?: boolean;
};

export function NotificationCard({
  notification,
  showActions = true,
}: NotificationCardProps) {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 20,
        padding: 16,
        marginBottom: 12,
        borderLeftWidth: 3,
        borderLeftColor: notification.borderColor,
        flexDirection: "row",
        gap: 12,
        alignItems: "flex-start",
      }}
    >
      <NotificationAvatar avatar={notification.avatar} />

      <View style={{ flex: 1, flexDirection: "column", gap: 4 }}>
        <Text
          style={{
            fontFamily: "Inter-Bold",
            fontSize: 14,
            fontWeight: "700",
            color: foreground,
            lineHeight: 20,
          }}
        >
          {notification.title}
        </Text>

        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            fontWeight: "400",
            color: mutedForeground,
            lineHeight: 18,
          }}
        >
          {notification.body}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 8,
            gap: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            {notification.time}
          </Text>

          {showActions && notification.actions.length > 0 && (
            <View style={{ flexDirection: "row", gap: 8 }}>
              {notification.actions.map((action) => (
                <ActionButton
                  key={action}
                  label={action}
                  variant={action === "Approve" ? "lime" : "gray"}
                />
              ))}
            </View>
          )}
        </View>
      </View>

      <StyledFeather
        name="chevron-right"
        size={18}
        color="#C4C4BC"
        style={{ marginTop: 2, opacity: 0.6 }}
      />
    </View>
  );
}

export default NotificationCard;
