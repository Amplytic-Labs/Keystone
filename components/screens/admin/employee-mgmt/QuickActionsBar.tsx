import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type QuickActionsBarProps = {
  onAdd: () => void;
  onBulk: () => void;
  onExport: () => void;
};

const QuickActionsBar = ({ onAdd, onBulk, onExport }: QuickActionsBarProps) => {
  const background = useThemeColor("background");

  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderTopWidth: 1,
        borderTopColor: border,
        paddingHorizontal: 24,
        paddingTop: 16,
        paddingBottom: 32,
        flexDirection: "row",
        gap: 12,
      }}
    >
      <Pressable
        onPress={onAdd}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, flex: 2 })}
      >
        <View
          style={{
            height: 48,
            borderRadius: 24,
            backgroundColor: "#FF5A1F",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          <StyledFeather name="plus" size={18} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: "#FFFFFF",
            }}
          >
            Add Employee
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onBulk}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1, flex: 1 })}
      >
        <View
          style={{
            height: 48,
            borderRadius: 24,
            backgroundColor: "#0E0F0C",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          <StyledFeather name="users" size={16} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#FFFFFF",
            }}
          >
            Bulk
          </Text>
        </View>
      </Pressable>

      <Pressable
        onPress={onExport}
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
      >
        <View
          style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: background,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <StyledFeather name="download" size={18} color="#0E0F0C" />
        </View>
      </Pressable>
    </View>
  );
};

export default QuickActionsBar;
