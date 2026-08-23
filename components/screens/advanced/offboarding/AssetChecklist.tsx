import React, { useState } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Checkbox, useThemeColor } from "heroui-native";
import type { AssetItem } from "./types";

const StyledFeather = withUniwind(Feather);

type AssetChecklistProps = {
  items: AssetItem[];
};

const AssetChecklist = ({ items: initialItems }: AssetChecklistProps) => {
  const foreground = useThemeColor("foreground");
  const surfaceSecondary = useThemeColor("surface-secondary");
  const [items, setItems] = useState(initialItems);

  const toggleItem = (id: number) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, returned: !item.returned } : item
      )
    );
  };

  const returnedCount = items.filter((item) => item.returned).length;

  return (
    <View style={{ marginHorizontal: 24, marginTop: 16 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 12,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-SemiBold",
            fontSize: 16,
            fontWeight: 600,
            color: foreground,
          }}
        >
          Asset Return Checklist
        </Text>
        <StyledFeather name="package" size={18} color="#8A8A82" />
      </View>

      <View className="bg-surface rounded-[20px] p-4">
        <View style={{ gap: 10 }}>
          {items.map((item) => (
            <View
              key={item.id}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                padding: 10,
                backgroundColor: "#F9F8F6",
                borderRadius: 12,
              }}
            >
              <Checkbox
                isSelected={item.returned}
                onSelectedChange={() => toggleItem(item.id)}
                animation="disable-all"
                className="w-5 h-5 rounded-md"
              >
                <Checkbox.Indicator animation={false} />
              </Checkbox>

              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  backgroundColor: surfaceSecondary,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name={item.iconName} size={14} color="#0E0F0C" />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  className="text-[13px] font-medium text-foreground"
                 style={{fontFamily: "Inter-Medium"}}>
                  {item.name}
                </Text>
                {item.detail ? (
                  <Text className="text-[11px] text-muted-foreground">
                    {item.detail}
                  </Text>
                ) : null}
              </View>
            </View>
          ))}
        </View>

        <View
          style={{
            marginTop: 14,
            paddingTop: 14,
            borderTopWidth: 1,
            borderTopColor: "#EDEAE4",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text className="text-[12px] text-muted-foreground">Progress</Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 13,
              fontWeight: 600,
              color: foreground,
            }}
          >
            {returnedCount} of {items.length} returned
          </Text>
        </View>
      </View>
    </View>
  );
};

export default AssetChecklist;
