import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type QuickActionsBarProps = {
  onAddShift?: () => void;
  onCopyWeek?: () => void;
  onSwap?: () => void;
};

const QuickActionsBar = ({ onAddShift, onCopyWeek, onSwap }: QuickActionsBarProps) => {
  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={onAddShift}
          hitSlop={4}
          style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 14,
              borderRadius: 20,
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
              Add Shift
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onCopyWeek}
          hitSlop={4}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingHorizontal: 18,
              paddingVertical: 14,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: "#E3E0D7",
              backgroundColor: "#FFFFFF",
            }}
          >
            <StyledFeather name="calendar" size={16} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#0E0F0C",
              }}
            >
              Copy Week
            </Text>
          </View>
        </Pressable>

        <Pressable
          onPress={onSwap}
          hitSlop={4}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              paddingHorizontal: 18,
              paddingVertical: 14,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: "#E3E0D7",
              backgroundColor: "#FFFFFF",
            }}
          >
            <StyledFeather name="users" size={16} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#0E0F0C",
              }}
            >
              Swap
            </Text>
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default QuickActionsBar;
