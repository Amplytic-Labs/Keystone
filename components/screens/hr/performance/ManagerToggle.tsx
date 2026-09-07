import React from "react";
import { View, Text, Pressable } from "react-native";
import { Switch, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type ManagerToggleProps = {
  isManagerView: boolean;
  onChange: (next: boolean) => void;
};

const ManagerToggle = ({ isManagerView, onChange }: ManagerToggleProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: isManagerView ? "#FF5A1F" : surface,
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderWidth: 1.5,
        borderColor: isManagerView ? "#FF5A1F" : "#D4D2CA",
      }}
    >
      <StyledFeather
        name={isManagerView ? "star" : "star"}
        size={16}
        color={isManagerView ? "#FFFFFF" : foreground}
      />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 13,
          color: isManagerView ? "#FFFFFF" : foreground,
          flex: 1,
        }}
      >
        {isManagerView ? "Manager Mode: ON" : "Enable Rating Mode"}
      </Text>

      {isManagerView && (
        <View
          style={{
            backgroundColor: "rgba(255,255,255,0.2)",
            borderRadius: 4,
            paddingVertical: 2,
            paddingHorizontal: 6,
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
      )}

      <Switch
        isSelected={isManagerView}
        onSelectedChange={onChange}
        className="w-[44px] h-[26px]"
      >
        <Switch.Thumb />
      </Switch>
    </View>
  );
};

export default ManagerToggle;
