import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type DashboardHeaderProps = {
  greeting: string;
  name: string;
  role: string;
  company: string;
  avatarInitials: string;
  onBellPress?: () => void;
  onAvatarPress?: () => void;
};

const DashboardHeader = ({
  greeting,
  name,
  role,
  company,
  avatarInitials,
  onBellPress,
  onAvatarPress,
}: DashboardHeaderProps) => {
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View
      className="flex-row justify-between items-start"
      style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 20 }}
    >
      <View className="flex-row items-center flex-1" style={{ gap: 12 }}>
        <Pressable
          onPress={onAvatarPress}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
        >
          <View
            className="items-center justify-center bg-foreground"
            style={{ width: 44, height: 44, borderRadius: 14 }}
          >
            <Text
              className="text-white"
              style={{ fontSize: 15, fontFamily: "Inter-Bold", fontWeight: "700" }}
            >
              {avatarInitials}
            </Text>
          </View>
        </Pressable>

        <View style={{ gap: 2 }}>
          <Text
            className="text-foreground"
            style={{ fontSize: 17, fontFamily: "Inter-SemiBold", fontWeight: "600", lineHeight: 22 }}
          >
            {greeting}, {name}
          </Text>
          <Text
            className="text-muted-foreground"
            style={{ fontSize: 11, fontFamily: "Inter-Regular", fontWeight: "400", lineHeight: 15 }}
          >
            {role} · {company}
          </Text>
        </View>
      </View>

      <Pressable
        onPress={onBellPress}
        hitSlop={8}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          className="items-center justify-center"
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: surfaceSecondary,
          }}
        >
          <StyledFeather name="bell" size={18} className="text-foreground" />
          <View
            style={{
              position: "absolute",
              top: 8,
              right: 8,
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: "#FF5A1F",
            }}
          />
        </View>
      </Pressable>
    </View>
  );
};

export default DashboardHeader;
