import React from "react";
import { View, Text, Pressable } from "react-native";
import { Separator } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ToggleSwitch } from "./ToggleSwitch";
import type { IconName } from "./data";

const StyledFeather = withUniwind(Feather);

type SettingsMenuItemProps = {
  iconName: IconName;
  label: string;
  subtitle?: string;
  hasToggle?: boolean;
  toggleValue?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
  isLast?: boolean;
};

export function SettingsMenuItem({
  iconName,
  label,
  subtitle,
  hasToggle = false,
  toggleValue,
  onToggle,
  onPress,
  isLast = false,
}: SettingsMenuItemProps) {
  const leftContent = (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 14, flex: 1 }}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: "#F4F2EC",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name={iconName} size={18} className="text-foreground" />
      </View>

      <View style={{ gap: 2 }}>
        <Text
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 14,
            fontWeight: "500",
            color: "#0E0F0C",
            lineHeight: 20,
          }}
        >
          {label}
        </Text>
        {subtitle ? (
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: "#8A8A82",
              lineHeight: 16,
            }}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>
    </View>
  );

  const trailing = hasToggle ? (
    <ToggleSwitch value={Boolean(toggleValue)} onChange={onToggle ?? (() => {})} />
  ) : (
    <StyledFeather
      name="chevron-right"
      size={18}
      className="text-muted-foreground"
    />
  );

  return (
    <View>
      {hasToggle ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 14,
          }}
        >
          {leftContent}
          {trailing}
        </View>
      ) : (
        <Pressable
          onPress={onPress}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 14,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          {leftContent}
          {trailing}
        </Pressable>
      )}
      {!isLast ? <Separator /> : null}
    </View>
  );
}

export default SettingsMenuItem;
