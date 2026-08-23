import React from "react";
import { View, Text, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ComponentProps } from "react";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type SettingsInputFieldProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  iconName?: IconName;
  multiline?: boolean;
  keyboardType?: "default" | "email-address" | "phone-pad" | "url" | "numeric";
};

export const SettingsInputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  iconName,
  multiline = false,
  keyboardType = "default",
}: SettingsInputFieldProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: mutedForeground,
          marginBottom: 6,
          letterSpacing: 0.3,
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          backgroundColor: "#F9F8F6",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          overflow: "hidden",
        }}
      >
        {iconName && (
          <View
            style={{
              padding: 12,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={iconName} size={16} color="#8A8A82" />
          </View>
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8A8A82"
          keyboardType={keyboardType}
          multiline={multiline}
          textAlignVertical={multiline ? "top" : "center"}
          style={{
            flex: 1,
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: foreground,
            padding: 12,
            minHeight: multiline ? 72 : undefined,
          }}
        />
      </View>
    </View>
  );
};

type SettingsDisplayFieldProps = {
  label: string;
  value: string;
  iconName: IconName;
};

export const SettingsDisplayField = ({
  label,
  value,
  iconName,
}: SettingsDisplayFieldProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: mutedForeground,
          marginBottom: 6,
          letterSpacing: 0.3,
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: "#F9F8F6",
          borderRadius: 12,
          borderWidth: 1,
          borderColor: border,
          padding: 12,
          gap: 10,
        }}
      >
        <StyledFeather name={iconName} size={16} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: foreground,
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
};

type SettingsSectionHeaderProps = {
  title: string;
  trailing?: React.ReactNode;
};

export const SettingsSectionHeader = ({
  title,
  trailing,
}: SettingsSectionHeaderProps) => {
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingVertical: 16,
        paddingHorizontal: 4,
        paddingBottom: 12,
      }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          color: mutedForeground,
          letterSpacing: 1.5,
          textTransform: "uppercase",
        }}
      >
        {title}
      </Text>
      {trailing}
    </View>
  );
};

type SettingsCardProps = {
  children: React.ReactNode;
};

export const SettingsCard = ({ children }: SettingsCardProps) => {
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 20,
        paddingHorizontal: 16,
        marginBottom: 16,
        paddingVertical: 0,
      }}
    >
      {children}
    </View>
  );
};

type SettingsButtonProps = {
  label: string;
  variant: "primary" | "outline" | "ghost";
  iconName?: IconName;
  onPress?: () => void;
  fullWidth?: boolean;
  size?: "default" | "small";
};

export const SettingsButton = ({
  label,
  variant,
  iconName,
  onPress,
  fullWidth,
  size = "default",
}: SettingsButtonProps) => {
  const themeBorder = useThemeColor("border");
  const bg =
    variant === "primary"
      ? "#FF5A1F"
      : variant === "outline"
        ? "transparent"
        : "transparent";
  const textColor =
    variant === "primary"
      ? "#FFFFFF"
      : variant === "outline"
        ? "#0E0F0C"
        : "#FF5A1F";
  const borderStyle =
    variant === "outline" ? { borderWidth: 1.5, borderColor: themeBorder } : {};

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        borderRadius: 12,
        backgroundColor: bg,
        paddingVertical: size === "small" ? 8 : 10,
        paddingHorizontal: size === "small" ? 16 : 20,
        width: fullWidth ? "100%" : undefined,
        ...borderStyle,
      }}
      onTouchEnd={onPress}
    >
      {iconName && (
        <StyledFeather
          name={iconName}
          size={size === "small" ? 15 : 17}
          color={textColor}
        />
      )}
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: size === "small" ? 13 : 14,
          color: textColor,
        }}
      >
        {label}
      </Text>
    </View>
  );
};

type SettingsBadgeProps = {
  text: string;
  color?: string;
  bgColor?: string;
};

export const SettingsBadge = ({
  text,
  color = "#8A8A82",
  bgColor,
}: SettingsBadgeProps) => {
  return (
    <View
      style={{
        backgroundColor: bgColor ?? `${color}18`,
        borderRadius: 999,
        paddingVertical: 4,
        paddingHorizontal: 10,
      }}
    >
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 11,
          color,
          letterSpacing: 0.2,
        }}
      >
        {text}
      </Text>
    </View>
  );
};
