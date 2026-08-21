import type { ComponentProps } from "react";
import type Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type NotificationType =
  | "leave"
  | "attendance"
  | "payroll"
  | "hire"
  | "system";

export type NotificationAvatar =
  | {
      type: "initials";
      initials: string;
      bgColor: string;
    }
  | {
      type: "icon";
      iconName: IconName;
      bgColor: string;
    };

export type Notification = {
  id: number;
  type: NotificationType;
  title: string;
  body: string;
  time: string;
  unread: boolean;
  avatar: NotificationAvatar;
  borderColor: string;
  actions: string[];
};

export type FilterTab = {
  id: string;
  label: string;
};
