import React, { type ComponentProps } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type IconName = ComponentProps<typeof Feather>["name"];

type InfoRowProps = {
  iconName: IconName;
  label: string;
  value: string;
  showCopy?: boolean;
  isLast?: boolean;
  onCopy?: () => void;
};

export function InfoRow({
  iconName,
  label,
  value,
  showCopy = false,
  isLast = false,
  onCopy,
}: InfoRowProps) {
  const separator = useThemeColor("separator");
  const valueFontFamily = showCopy ? "Inter-SemiBold" : "Inter-Medium";
  return (
    <View
      className="flex-row items-center px-4 py-4 gap-3"
      style={
        !isLast
          ? { borderBottomWidth: 1, borderBottomColor: separator }
          : undefined
      }
    >
      <StyledFeather name={iconName} size={20} className="text-muted-foreground" />
      <Text className="flex-1 text-sm text-muted-foreground">{label}</Text>
      <Text
        className="text-sm text-foreground"
        style={{
          fontFamily: valueFontFamily,
          ...(showCopy ? { marginRight: 8 } : {}),
        }}
      >
        {value}
      </Text>
      {showCopy && (
        <Pressable onPress={onCopy} hitSlop={8}>
          <StyledFeather name="copy" size={16} className="text-muted-foreground" />
        </Pressable>
      )}
    </View>
  );
}

export default InfoRow;
