import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";

const StyledFeather = withUniwind(Feather);

type PayscaleHeaderProps = {
  onBack: () => void;
  onSettings: () => void;
};

const PayscaleHeader = ({ onBack, onSettings }: PayscaleHeaderProps) => {
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 56, paddingBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flex: 1 }}>
          <BackButton onPress={onBack} />
          <View style={{ flex: 1, gap: 2 }}>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 24,
                color: "#0E0F0C",
                letterSpacing: -0.5,
                lineHeight: 28,
              }}
              numberOfLines={1}
            >
              Payscale & Compensation
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: "#8A8A82",
                lineHeight: 16,
              }}
              numberOfLines={1}
            >
              Configure salary structures and pay grades
            </Text>
          </View>
        </View>
        <Pressable
          onPress={onSettings}
          hitSlop={8}
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            borderRadius: 12,
            backgroundColor: "#FFFFFF",
            borderWidth: 1,
            borderColor: "#E3E0D7",
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.08,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          })}
        >
          <StyledFeather name="sliders" size={20} color="#0E0F0C" />
        </Pressable>
      </View>
    </View>
  );
};

export default PayscaleHeader;
