import React from "react";
import { View, Text } from "react-native";
import { Switch, useThemeColor } from "heroui-native";
import { type DeductionBenefit } from "./data";

type DeductionItemProps = {
  item: DeductionBenefit;
  onToggle: (id: number) => void;
};

const DeductionItem = ({ item, onToggle }: DeductionItemProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View
      style={{
        backgroundColor: surface,
        borderRadius: 16,
        padding: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: border,
        opacity: item.active ? 1 : 0.6,
      }}
    >
      <View style={{ gap: 6, flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: foreground,
            }}
          >
            {item.name}
          </Text>
          {item.mandatory ? (
            <View
              style={{
                backgroundColor: "#0E0F0C",
                paddingVertical: 2,
                paddingHorizontal: 6,
                borderRadius: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 10,
                  color: "#FFFFFF",
                  textTransform: "uppercase",
                  letterSpacing: 0.3,
                }}
              >
                Mandatory
              </Text>
            </View>
          ) : (
            <View
              style={{
                backgroundColor: background,
                paddingVertical: 2,
                paddingHorizontal: 6,
                borderRadius: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 10,
                  color: mutedForeground,
                }}
              >
                Optional
              </Text>
            </View>
          )}
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 14,
              color: accent,
            }}
          >
            {item.value}
          </Text>
          <View
            style={{
              backgroundColor: background,
              paddingVertical: 3,
              paddingHorizontal: 8,
              borderRadius: 6,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: mutedForeground,
              }}
            >
              {item.type}
            </Text>
          </View>
          {item.editable && (
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 10,
                color: accent,
              }}
            >
              Editable
            </Text>
          )}
        </View>
      </View>

      <View style={{ marginLeft: 12 }}>
        <Switch
          isSelected={item.active}
          isDisabled={item.mandatory}
          onSelectedChange={() => !item.mandatory && onToggle(item.id)}
          className="w-[44px] h-[26px]"
        >
          <Switch.Thumb className="w-[20px] h-[20px]" />
        </Switch>
      </View>
    </View>
  );
};

export default DeductionItem;
