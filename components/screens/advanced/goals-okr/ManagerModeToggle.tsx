import React from "react";
import { View, Text } from "react-native";
import { Switch, ControlField, Label, Description } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type ManagerModeToggleProps = {
  enabled: boolean;
  onToggle: () => void;
};

const ManagerModeToggle = ({ enabled, onToggle }: ManagerModeToggleProps) => {
  const bgColor = enabled ? "#FF5A1F" : "#FFFFFF";
  const borderColor = enabled ? "#FF5A1F" : "#D4D2CA";
  const iconColor = enabled ? "#FFFFFF" : "#0E0F0C";
  const titleColor = enabled ? "#FFFFFF" : "#0E0F0C";
  const subtitleColor = enabled ? "rgba(255,255,255,0.85)" : "#8A8A82";

  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
      <ControlField
        isSelected={enabled}
        onSelectedChange={() => onToggle()}
        animation="disable-all"
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          backgroundColor: bgColor,
          borderWidth: 1.5,
          borderColor,
          borderRadius: 10,
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            flex: 1,
          }}
        >
          <StyledFeather
            name={enabled ? "eye-off" : "eye"}
            size={16}
            color={iconColor}
          />
          <View style={{ flex: 1, gap: 2 }}>
            <Label>
              <Label.Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: titleColor,
                }}
              >
                {enabled ? "Manager Mode: ON" : "Enable Manager Mode"}
              </Label.Text>
            </Label>
            <Description
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: subtitleColor,
              }}
            >
              {enabled ? "Tap to exit manager view" : "View team goals and rate KRs"}
            </Description>
          </View>
          {enabled ? (
            <View
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                borderRadius: 4,
                paddingHorizontal: 6,
                paddingVertical: 2,
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 11,
                  color: "#FFFFFF",
                }}
              >
                RATE KRs
              </Text>
            </View>
          ) : null}
        </View>
        <ControlField.Indicator>
          <Switch>
            <Switch.Thumb className="size-[18px]" />
          </Switch>
        </ControlField.Indicator>
      </ControlField>
    </View>
  );
};

export default ManagerModeToggle;
