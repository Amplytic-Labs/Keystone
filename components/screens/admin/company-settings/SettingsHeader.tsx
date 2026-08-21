import React from "react";
import { View, Text, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";
import { SettingsButton } from "./SettingsControls";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SettingsHeaderProps = {
  onSave: () => void;
};

const SettingsHeader = ({ onSave }: SettingsHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const insets = useSafeAreaInsets();
  const router = useRouter();

  return (
    <View
      style={{
        paddingTop: Math.max(12, insets.top + 8),
        paddingHorizontal: 20,
        paddingBottom: 16,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 8,
        }}
      >
        <BackButton onPress={() => router.back()} />
        <View>
          <SettingsButton
            label="Save"
            variant="primary"
            size="small"
            iconName="save"
            onPress={onSave}
          />
        </View>
      </View>

      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 28,
          color: foreground,
          letterSpacing: -0.5,
          lineHeight: 34,
          marginTop: 8,
        }}
      >
        Company Settings
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 14,
          color: mutedForeground,
          marginTop: 4,
        }}
      >
        Manage your organization
      </Text>
    </View>
  );
};

export default SettingsHeader;
