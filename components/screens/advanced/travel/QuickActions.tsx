import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type QuickActionsProps = {
  onNewRequest?: () => void;
  onPolicy?: () => void;
};

const QuickActions = ({ onNewRequest, onPolicy }: QuickActionsProps) => {
  const foreground = useThemeColor("foreground");
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Pressable
          onPress={onNewRequest}
          hitSlop={4}
          style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.9 : 1 })}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              paddingHorizontal: 20,
              paddingVertical: 14,
              borderRadius: 14,
              backgroundColor: "#FF5A1F",
            }}
          >
            <StyledFeather name="plus" size={18} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#FFFFFF",
              }}
            >
              New Request
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onPolicy}
          hitSlop={4}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderRadius: 14,
              backgroundColor: surfaceSecondary,
            }}
          >
            <StyledFeather name="file-text" size={16} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: foreground,
              }}
            >
              Policy
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default QuickActions;
