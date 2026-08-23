import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TimeOffHeaderProps = {
  onBackPress: () => void;
  onRequestPress: () => void;
};

const TimeOffHeader = ({ onBackPress, onRequestPress }: TimeOffHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  return (
    <View
      style={{
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
        <BackButton onPress={onBackPress} />
        <View style={{ marginLeft: 12, flexShrink: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 28,
              lineHeight: 34,
              color: foreground,
              letterSpacing: -0.5,
            }}
          >
            Time Off
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: mutedForeground,
              marginTop: 2,
            }}
          >
            Request & manage leave
          </Text>
        </View>
      </View>
      <Pressable
        onPress={onRequestPress}
        hitSlop={4}
        style={({ pressed }) => ({
          height: 44,
          paddingLeft: 16,
          paddingRight: 16,
          borderRadius: 14,
          backgroundColor: "#0E0F0C",
          flexDirection: "row",
          alignItems: "center",
          opacity: pressed ? 0.9 : 1,
        })}
      >
        <StyledFeather name="plus" size={18} color="#FFFFFF" />
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: "#FFFFFF",
            marginLeft: 6,
          }}
        >
          Request
        </Text>
      </Pressable>
    </View>
  );
};

export default TimeOffHeader;
