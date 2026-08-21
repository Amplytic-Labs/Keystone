import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type BottomActionBarProps = {
  onPreview: () => void;
  onSave: () => void;
};

const BottomActionBar = ({ onPreview, onSave }: BottomActionBarProps) => {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E3E0D7",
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
          backgroundColor: "#F4F2EC",
          borderWidth: 1,
          borderColor: "#E3E0D7",
          borderRadius: 14,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        <StyledFeather name="eye" size={18} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#0E0F0C",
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
