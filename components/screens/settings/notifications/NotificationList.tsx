import React from "react";
import { View } from "react-native";
import { NotificationCard } from "./NotificationCard";
import type { Notification } from "./types";

type NotificationListProps = {
  notifications: Notification[];
  showActions?: boolean;
};

export function NotificationList({
  notifications,
  showActions = true,
}: NotificationListProps) {
  return (
    <View style={{ paddingHorizontal: 24 }}>
      {notifications.map((notification) => (
        <NotificationCard
          key={notification.id}
          notification={notification}
          showActions={showActions}
        />
      ))}
    </View>
  );
}

export default NotificationList;
