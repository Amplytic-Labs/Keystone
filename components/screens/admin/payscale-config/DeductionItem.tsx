import React from "react";
import { View, Text } from "react-native";
import { Switch } from "heroui-native";
import { type DeductionBenefit } from "./data";

type DeductionItemProps = {
  item: DeductionBenefit;
  onToggle: (id: number) => void;
};

const DeductionItem = ({ item, onToggle }: DeductionItemProps) => {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 16,
        padding: 16,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#E3E0D7",
        opacity: item.active ? 1 : 0.6,
      }}
    >
      <View style={{ gap: 6, flex: 1 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: "#0E0F0C",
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
                backgroundColor: "#F4F2EC",
                paddingVertical: 2,
                paddingHorizontal: 6,
                borderRadius: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 10,
                  color: "#8A8A82",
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
              color: "#FF5A1F",
            }}
          >
            {item.value}
          </Text>
          <View
            style={{
              backgroundColor: "#F4F2EC",
              paddingVertical: 3,
              paddingHorizontal: 8,
              borderRadius: 6,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: "#8A8A82",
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
                color: "#FF5A1F",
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
          animation="disable-all"
          className="w-[44px] h-[26px]"
        >
          <Switch.Thumb className="w-[20px] h-[20px]" animation={false} />
        </Switch>
      </View>
    </View>
  );
};

export default DeductionItem;
