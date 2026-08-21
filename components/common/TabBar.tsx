import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

const TAB_ICONS: Record<string, IconName> = {
  index: "home",
  announcements: "bell",
  employees: "users",
  calendar: "calendar",
  profile: "user",
};

const TAB_LABELS: Record<string, string> = {
  index: "Home",
  announcements: "Updates",
  employees: "Team",
  calendar: "Calendar",
  profile: "Profile",
};

export function TabBar(props: any) {
  const { state, navigation, insets } = props;

  return (
    <View
      className="absolute bottom-0 left-0 right-0 px-4"
      style={{ paddingBottom: insets.bottom + 8 }}
      pointerEvents="box-none"
    >
      <View className="flex-row bg-foreground rounded-[24px] px-2 py-2">
        {state.routes.map((route: any, index: number) => {
          const isFocused = state.index === index;
          const iconName = TAB_ICONS[route.name] || "circle";
          const label = TAB_LABELS[route.name] || route.name;

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              className="flex-1 items-center justify-center py-2"
              style={{ opacity: isFocused ? 1 : 0.5 }}
            >
              <View
                className="flex-row items-center gap-1.5 px-3 py-1.5 rounded-full"
                style={{
                  backgroundColor: isFocused ? "#FF5A1F" : "transparent",
                }}
              >
                <StyledFeather
                  name={iconName}
                  size={18}
                  className="text-background"
                />
                {isFocused && (
                  <Text className="text-xs font-semibold text-background">
                    {label}
                  </Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default TabBar;
