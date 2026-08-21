import React from "react";
import { View, Text, Pressable } from "react-native";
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
  const textColor = enabled ? "#FFFFFF" : "#0E0F0C";

  return (
    <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
      <Pressable
        onPress={onToggle}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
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
            alignSelf: "flex-start",
          }}
        >
          <StyledFeather
            name={enabled ? "eye-off" : "eye"}
            size={16}
            color={iconColor}
          />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: textColor,
            }}
          >
            {enabled ? "Manager Mode: ON" : "Enable Manager Mode"}
          </Text>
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
      </Pressable>
    </View>
  );
};

export default ManagerModeToggle;
