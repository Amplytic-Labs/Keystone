import type { ComponentProps } from "react";
import type Feather from "@react-native-vector-icons/feather";

export type IconName = ComponentProps<typeof Feather>["name"];

export type SettingsRole = "admin" | "hr" | "employee";

export type SettingsItem = {
  id: number;
  iconName: IconName;
  label: string;
  subtitle?: string;
  hasToggle?: boolean;
};

export const ROLE_CONFIG: Record<
  SettingsRole,
  { label: string; color: string }
> = {
  admin: { label: "Admin", color: "#0E0F0C" },
  hr: { label: "HR Manager", color: "#FF5A1F" },
  employee: { label: "Employee", color: "#8A8A82" },
};

export const PROFILE_DATA = {
  initials: "AR",
  name: "Alex Rivera",
  email: "alex@keystonehq.com",
};

export const ACCOUNT_ITEMS: SettingsItem[] = [
  { id: 1, iconName: "user", label: "Personal Information" },
  { id: 2, iconName: "shield", label: "Security & Password" },
  { id: 3, iconName: "bell", label: "Notifications", hasToggle: true },
  { id: 4, iconName: "credit-card", label: "Payment Methods" },
];

export const PREFERENCES_ITEMS: SettingsItem[] = [
  { id: 1, iconName: "droplet", label: "Appearance", subtitle: "Light" },
  { id: 2, iconName: "globe", label: "Language", subtitle: "English" },
  { id: 3, iconName: "clock", label: "Timezone", subtitle: "UTC-5" },
];

export const ORGANIZATION_ITEMS: SettingsItem[] = [
  { id: 1, iconName: "briefcase", label: "Company Settings" },
  { id: 2, iconName: "users", label: "Team Members", subtitle: "248 members" },
  { id: 3, iconName: "key", label: "Integrations", subtitle: "3 connected" },
];

export const SUPPORT_ITEMS: SettingsItem[] = [
  { id: 1, iconName: "help-circle", label: "Help Center" },
  { id: 2, iconName: "message-square", label: "Contact Support" },
  { id: 3, iconName: "file-text", label: "Terms & Privacy" },
];

export const APP_VERSION = "Keystone v2.1.0";
