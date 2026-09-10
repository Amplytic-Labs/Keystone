import React from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather, {
  type FeatherIconName,
} from "@react-native-vector-icons/feather";
import DemoScreenButton, {
  type DemoScreen,
} from "./DemoScreenButton";

const StyledFeather = withUniwind(Feather);

const SECTION_ICONS: Record<string, FeatherIconName> = {
  Auth: "log-in",
  Tabs: "layout",
  Helper: "users",
  "HR Only": "briefcase",
  "Employee Self-Service": "file-text",
  Settings: "settings",
  "Advanced HR": "layers",
  "Admin & Setup": "shield",
};

type DemoSectionProps = {
  title: string;
  screens: DemoScreen[];
  onNavigate: (route: string) => void;
};

const DemoSection = ({ title, screens, onNavigate }: DemoSectionProps) => {
  const iconName = SECTION_ICONS[title] ?? "circle";

  return (
    <View className="mb-6">
      <View className="flex-row items-center gap-2 px-5 mb-2.5">
        <StyledFeather
          name={iconName}
          size={13}
          className="text-accent"
        />
        <Text className="text-[11px] font-semibold text-muted-foreground tracking-[1.2px] uppercase" style={{fontFamily: "Inter-SemiBold"}}>
          {title}
        </Text>
      </View>
      <View className="px-5 gap-2">
        {screens.map((screen) => (
          <DemoScreenButton
            key={screen.route}
            label={screen.label}
            route={screen.route}
            onPress={onNavigate}
          />
        ))}
      </View>
    </View>
  );
};

export default DemoSection;
