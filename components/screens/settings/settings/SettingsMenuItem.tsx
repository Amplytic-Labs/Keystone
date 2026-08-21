import React from "react";
import { View, Text, Pressable } from "react-native";
import { Separator, ControlField, Label, Description, Switch } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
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
  );

  if (hasToggle) {
    return (
      <View>
        <ControlField
          isSelected={Boolean(toggleValue)}
          onSelectedChange={(v: boolean) => onToggle?.(v)}
          animation="disable-all"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 14,
            paddingVertical: 14,
          }}
        >
          {leftContent}
          <View style={{ flex: 1, gap: 2 }}>
            <Label>
              <Label.Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 14,
                  color: "#0E0F0C",
                  lineHeight: 20,
                }}
              >
                {label}
              </Label.Text>
            </Label>
            {subtitle ? (
              <Description
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: "#8A8A82",
                  lineHeight: 16,
                }}
              >
                {subtitle}
              </Description>
            ) : null}
          </View>
          <ControlField.Indicator>
            <Switch animation="disable-all" className="w-[48px] h-[28px] rounded-[14px]">
              <Switch.Thumb
                className="w-[22px] h-[22px] bg-white rounded-full"
                animation={false}
              />
            </Switch>
          </ControlField.Indicator>
        </ControlField>
        {!isLast ? <Separator /> : null}
      </View>
    );
  }

  return (
    <View>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 14,
          paddingVertical: 14,
          opacity: pressed ? 0.7 : 1,
        })}
      >
        {leftContent}
        <View style={{ flex: 1, gap: 2 }}>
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
        <StyledFeather
          name="chevron-right"
          size={18}
          className="text-muted-foreground"
        />
      </Pressable>
      {!isLast ? <Separator /> : null}
    </View>
  );
}

export default SettingsMenuItem;
