import React from "react";
import { View, Text } from "react-native";
import { Switch } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type ManagerToggleProps = {
  isManagerView: boolean;
  onChange: (next: boolean) => void;
};

const ManagerToggle = ({ isManagerView, onChange }: ManagerToggleProps) => {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: isManagerView ? "#FF5A1F" : "#FFFFFF",
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderWidth: 1.5,
        borderColor: isManagerView ? "#FF5A1F" : "#D4D2CA",
      }}
    >
      <StyledFeather
        name={isManagerView ? "eye-off" : "eye"}
        size={16}
        color={isManagerView ? "#FFFFFF" : "#0E0F0C"}
      />
      <Text
        style={{
          fontFamily: "Inter-SemiBold",
          fontSize: 13,
          color: isManagerView ? "#FFFFFF" : "#0E0F0C",
          flex: 1,
        }}
      >
        {isManagerView ? "Manager Mode: ON" : "Enable Manager Mode"}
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
        animation="disable-all"
        className="w-[44px] h-[26px]"
      >
        <Switch.Thumb className="w-[20px] h-[20px]" animation={false} />
      </Switch>
    </View>
  );
};

export default ManagerToggle;
