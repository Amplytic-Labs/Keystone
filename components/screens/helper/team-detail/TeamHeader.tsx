import React from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { TEAM_DATA } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type TeamHeaderProps = {
  onInvitePress?: () => void;
  showInvite?: boolean;
};

const TeamHeader = ({ onInvitePress, showInvite = true }: TeamHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const router = useRouter();

  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <BackButton onPress={() => router.back()} />

        {showInvite && (
          <Pressable
            onPress={onInvitePress}
            hitSlop={8}
            style={({ pressed }) => ({
              opacity: pressed ? 0.92 : 1,
              height: 40,
              paddingLeft: 14,
              paddingRight: 14,
              backgroundColor: "#0E0F0C",
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            })}
          >
            <StyledFeather name="plus" size={16} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                color: "#FFFFFF",
              }}
            >
              Invite
            </Text>
          </Pressable>
        )}
      </View>

      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontWeight: "700",
          fontSize: 28,
          lineHeight: 34,
          letterSpacing: -0.5,
          color: foreground,
        }}
      >
        {TEAM_DATA.name}
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 14,
          color: mutedForeground,
          marginTop: 4,
        }}
      >
        {TEAM_DATA.description} · {TEAM_DATA.memberCount} members
      </Text>
    </View>
  );
};

export default TeamHeader;
