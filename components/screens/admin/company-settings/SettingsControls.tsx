import React from "react";
import { View, Text, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ComponentProps } from "react";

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
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: "#8A8A82",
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
          borderColor: "#E3E0D7",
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
            color: "#0E0F0C",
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
  return (
    <View style={{ marginBottom: 14 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: "#8A8A82",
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
          borderColor: "#E3E0D7",
          padding: 12,
          gap: 10,
        }}
      >
        <StyledFeather name={iconName} size={16} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: "#0E0F0C",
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
          color: "#8A8A82",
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
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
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
  const border =
    variant === "outline" ? { borderWidth: 1.5, borderColor: "#E3E0D7" } : {};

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
        ...border,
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
