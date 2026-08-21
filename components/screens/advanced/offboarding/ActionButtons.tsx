import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ActionButtonsProps = {
  onViewChecklist: () => void;
  onProcessOffboarding: () => void;
};

const ActionButtons = ({ onViewChecklist, onProcessOffboarding }: ActionButtonsProps) => {
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ marginHorizontal: 24, marginTop: 16, marginBottom: 8, gap: 10 }}>
      <Pressable
        onPress={onViewChecklist}
        hitSlop={4}
        style={({ pressed }) => ({
          opacity: pressed ? 0.85 : 1,
          width: "100%",
          paddingVertical: 16,
          paddingHorizontal: 20,
          backgroundColor: surface,
          borderWidth: 1,
          borderColor: border,
          borderRadius: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        })}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <StyledFeather name="clipboard" size={18} color="#0E0F0C" />
          <Text
            className="text-[14px] font-medium text-foreground"
           style={{fontFamily: "Inter-Medium"}}>
            View Full Checklist
          </Text>
        </View>
        <StyledFeather name="arrow-right" size={16} color="#8A8A82" />
      </Pressable>

      <Pressable
        onPress={onProcessOffboarding}
        hitSlop={4}
        style={({ pressed }) => ({
          opacity: pressed ? 0.85 : 1,
          width: "100%",
          paddingVertical: 18,
          paddingHorizontal: 20,
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          shadowColor: "rgba(14, 15, 12, 0.25)",
          shadowOpacity: 1,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 4 },
          elevation: 8,
        })}
      >
        <StyledFeather name="user-x" size={18} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 15,
            fontWeight: 600,
            color: "#FFFFFF",
          }}
        >
          Process Offboarding
        </Text>
      </Pressable>
    </View>
  );
};

export default ActionButtons;
