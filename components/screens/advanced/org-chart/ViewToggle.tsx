import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ViewToggleProps = {
  value: "hierarchy" | "list";
  onChange: (value: "hierarchy" | "list") => void;
};

const ViewToggle = ({ value, onChange }: ViewToggleProps) => {
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: surfaceSecondary,
        borderRadius: 14,
        padding: 4,
        gap: 4,
      }}
    >
      <Pressable
        onPress={() => onChange("hierarchy")}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 10,
            backgroundColor: value === "hierarchy" ? "#FF5A1F" : "transparent",
          }}
        >
          <StyledFeather name="share-2" size={16} color={value === "hierarchy" ? "#0E0F0C" : "#8A8A82"} />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: value === "hierarchy" ? "#0E0F0C" : "#8A8A82",
            }}
          >
            Hierarchy
          </Text>
        </View>
      </Pressable>
      <Pressable
        onPress={() => onChange("list")}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingVertical: 10,
            paddingHorizontal: 16,
            borderRadius: 10,
            backgroundColor: value === "list" ? "#FF5A1F" : "transparent",
          }}
        >
          <StyledFeather name="list" size={16} color={value === "list" ? "#0E0F0C" : "#8A8A82"} />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: value === "list" ? "#0E0F0C" : "#8A8A82",
            }}
          >
            List
          </Text>
        </View>
      </Pressable>
    </View>
  );
};

export default ViewToggle;
