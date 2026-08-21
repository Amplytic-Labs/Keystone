import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const ExportActions = () => {
  return (
    <View style={{ flexDirection: "row", gap: 10 }}>
      <Pressable
        style={({ pressed }) => ({
          flex: 1,
          opacity: pressed ? 0.9 : 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: "#0E0F0C",
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 20,
        })}
      >
        <StyledFeather name="file-text" size={18} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          Export PDF
        </Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => ({
          flex: 1,
          opacity: pressed ? 0.9 : 1,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          backgroundColor: "#FFFFFF",
          borderRadius: 14,
          paddingVertical: 14,
          paddingHorizontal: 20,
          borderWidth: 1,
          borderColor: "#E3E0D7",
        })}
      >
        <StyledFeather name="share-2" size={18} color="#0E0F0C" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#0E0F0C",
          }}
        >
          Share
        </Text>
      </Pressable>
    </View>
  );
};

export default ExportActions;
