import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type AddFabProps = {
  onPress?: () => void;
  color?: string;
  iconColor?: string;
};

const AddFab = ({ onPress, color = "#0E0F0C", iconColor = "#FFFFFF" }: AddFabProps) => {
  return (
    <View
      style={{
        position: "absolute",
        bottom: 24,
        right: 24,
        zIndex: 90,
      }}
    >
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: color,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="plus" size={24} color={iconColor} />
        </View>
      </Pressable>
    </View>
  );
};

export default AddFab;
