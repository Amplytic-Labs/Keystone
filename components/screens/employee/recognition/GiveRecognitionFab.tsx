import React from "react";
import { Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type GiveRecognitionFabProps = {
  onPress: () => void;
};

const GiveRecognitionFab = ({ onPress }: GiveRecognitionFabProps) => {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
    >
      <LinearGradient
        colors={["#FF5A1F", "#FF8A5C"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          width: 56,
          height: 56,
          borderRadius: 28,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: "#FF5A1F",
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.4,
          shadowRadius: 24,
          elevation: 8,
        }}
      >
        <StyledFeather name="plus" size={26} color="#FFFFFF" />
      </LinearGradient>
    </Pressable>
  );
};

export default GiveRecognitionFab;
