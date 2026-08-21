import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { ComponentProps } from "react";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type ModalInputProps = {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  iconName?: IconName;
  keyboardType?: "default" | "email-address" | "phone-pad" | "numeric";
  multiline?: boolean;
};

export const ModalInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  iconName,
  keyboardType = "default",
  multiline = false,
}: ModalInputProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: mutedForeground,
          marginBottom: 6,
          letterSpacing: 0.5,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
      <View
        style={{
          flexDirection: "row",
          alignItems: multiline ? "flex-start" : "center",
          backgroundColor: background,
          borderRadius: 12,
          paddingHorizontal: 14,
          height: multiline ? undefined : 44,
          borderWidth: 1,
          borderColor: border,
          paddingVertical: multiline ? 12 : 0,
        }}
      >
        {iconName && (
          <View style={{ marginRight: 10, marginTop: multiline ? 4 : 0 }}>
            <StyledFeather name={iconName} size={18} color="#8A8A82" />
          </View>
        )}
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8A8A82"
          keyboardType={keyboardType}
          multiline={multiline}
          numberOfLines={multiline ? 3 : 1}
          textAlignVertical={multiline ? "top" : "center"}
          style={{
            flex: 1,
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: foreground,
            padding: 0,
            minHeight: multiline ? 80 : undefined,
          }}
        />
      </View>
    </View>
  );
};

type ModalSelectProps = {
  label: string;
  value: string;
  options: string[];
  placeholder?: string;
  open: boolean;
  onToggle: () => void;
  onSelect: (option: string) => void;
  variant?: "default" | "danger";
};

export const ModalSelect = ({
  label,
  value,
  options,
  placeholder = "Select...",
  open,
  onToggle,
  onSelect,
  variant = "default",
}: ModalSelectProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  const separator = useThemeColor("separator");
  return (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontFamily: "Inter-Medium",
          fontSize: 12,
          color: variant === "danger" ? "#DC2626" : "#8A8A82",
          marginBottom: 6,
          letterSpacing: 0.5,
          textTransform: "uppercase",
        }}
      >
        {label}
      </Text>
      <Pressable onPress={onToggle} hitSlop={4}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: background,
            borderRadius: 12,
            paddingHorizontal: 14,
            height: 44,
            borderWidth: 1,
            borderColor: border,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: value ? "#0E0F0C" : "#8A8A82",
              flex: 1,
            }}
            numberOfLines={1}
          >
            {value || placeholder}
          </Text>
          <StyledFeather name="chevron-down" size={18} color="#8A8A82" />
        </View>
      </Pressable>
      {open && (
        <View
          style={{
            backgroundColor: surface,
            borderRadius: 12,
            marginTop: 4,
            paddingVertical: 4,
            borderWidth: 1,
            borderColor: border,
            maxHeight: 200,
          }}
        >
          {options.map((option, idx) => {
            const isSelected = option === value;
            const isLast = idx === options.length - 1;
            return (
              <Pressable
                key={option}
                onPress={() => onSelect(option)}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
              >
                <View
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    backgroundColor: isSelected ? "#FFF5ED" : "transparent",
                    borderBottomWidth: isLast ? 0 : 1,
                    borderBottomColor: separator,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 14,
                      color: foreground,
                    }}
                  >
                    {option}
                  </Text>
                  {isSelected && (
                    <StyledFeather name="check" size={16} color="#FF5A1F" />
                  )}
                </View>
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
};

type ModalButtonProps = {
  label: string;
  variant: "primary" | "secondary" | "danger" | "success";
  iconName?: IconName;
  onPress?: () => void;
};

export const ModalButton = ({
  label,
  variant,
  iconName,
  onPress,
}: ModalButtonProps) => {
  const bg =
    variant === "primary"
      ? "#FF5A1F"
      : variant === "secondary"
        ? "#0E0F0C"
        : variant === "danger"
          ? "#DC2626"
          : "#22C55E";

  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
    >
      <View
        style={{
          width: "100%",
          height: 48,
          borderRadius: 24,
          backgroundColor: bg,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
        }}
      >
        {iconName && <StyledFeather name={iconName} size={18} color="#FFFFFF" />}
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
};

type ModalCancelButtonProps = {
  label: string;
  onPress?: () => void;
};

export const ModalCancelButton = ({ label, onPress }: ModalCancelButtonProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
    >
      <View
        style={{
          width: "100%",
          height: 48,
          borderRadius: 24,
          backgroundColor: background,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
};
