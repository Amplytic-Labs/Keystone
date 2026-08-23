import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

export type Shortcut = {
  icon: IconName;
  label: string;
  subtitle: string;
  route: string;
};

type ShortcutLinksProps = {
  shortcuts: Shortcut[];
};

const ShortcutLinks = ({ shortcuts }: ShortcutLinksProps) => {
  const router = useRouter();
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const accent = useThemeColor("accent");

  return (
    <View style={{ paddingHorizontal: 20, paddingBottom: 20 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <Text style={{ fontFamily: "SpaceGrotesk-SemiBold", fontSize: 16, color: foreground, lineHeight: 22 }}>
          Shortcuts
        </Text>
        <Pressable onPress={() => router.push("/demo")} hitSlop={8}>
          <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 11, color: accent }}>
            View all
          </Text>
        </Pressable>
      </View>

      <View style={{ gap: 8 }}>
        {shortcuts.map((shortcut, index) => (
          <Pressable
            key={index}
            onPress={() => router.push(shortcut.route as any)}
            style={({ pressed }) => ({
              backgroundColor: surface,
              borderRadius: 16,
              padding: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              opacity: pressed ? 0.9 : 1,
            })}
          >
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                backgroundColor: "rgba(255, 90, 31, 0.1)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <StyledFeather name={shortcut.icon} size={18} color={accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: "Inter-SemiBold", fontSize: 14, color: foreground }}>
                {shortcut.label}
              </Text>
              <Text style={{ fontFamily: "Inter-Regular", fontSize: 12, color: mutedForeground, marginTop: 2 }}>
                {shortcut.subtitle}
              </Text>
            </View>
            <StyledFeather name="chevron-right" size={18} color={mutedForeground} />
          </Pressable>
        ))}
      </View>
    </View>
  );
};

export default ShortcutLinks;
