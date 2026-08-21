import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type BottomActionBarProps = {
  onPreview: () => void;
  onSave: () => void;
};

const BottomActionBar = ({ onPreview, onSave }: BottomActionBarProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderTopWidth: 1,
        borderTopColor: border,
        paddingVertical: 16,
        paddingHorizontal: 24,
        paddingBottom: 32,
        flexDirection: "row",
        gap: 12,
      }}
    >
      <Pressable
        onPress={onPreview}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingVertical: 14,
          paddingHorizontal: 20,
          backgroundColor: background,
          borderWidth: 1,
          borderColor: border,
          borderRadius: 14,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="eye" size={18} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: foreground,
          }}
        >
          Preview Payslip
        </Text>
      </Pressable>

      <Pressable
        onPress={onSave}
        style={({ pressed }) => ({
          flex: 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingVertical: 14,
          paddingHorizontal: 20,
          backgroundColor: "#FF5A1F",
          borderRadius: 14,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="save" size={18} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          Save Changes
        </Text>
      </Pressable>
    </View>
  );
};

export default BottomActionBar;
