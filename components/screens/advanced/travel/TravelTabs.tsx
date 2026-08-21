import React from "react";
import { View, Text, Pressable } from "react-native";
import { travelTabs, type TravelTabId } from "./data";
import { useThemeColor } from "heroui-native";

type TravelTabsProps = {
  value: TravelTabId;
  onChange: (value: TravelTabId) => void;
};

const TravelTabs = ({ value, onChange }: TravelTabsProps) => {
  const surfaceSecondary = useThemeColor("surface-secondary");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          backgroundColor: surfaceSecondary,
          borderRadius: 14,
          padding: 4,
          gap: 4,
        }}
      >
        {travelTabs.map((tab) => {
          const isActive = value === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onChange(tab.id)}
              hitSlop={4}
              style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.85 : 1 })}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: tab.count ? 6 : 0,
                  paddingVertical: 10,
                  paddingHorizontal: 16,
                  borderRadius: 10,
                  backgroundColor: isActive ? "#FFFFFF" : "transparent",
                }}
              >
                <Text
                  style={{
                    fontFamily: isActive ? "Inter-SemiBold" : "Inter-Medium",
                    fontSize: 12,
                    color: isActive ? "#0E0F0C" : "#8A8A82",
                  }}
                >
                  {tab.label}
                </Text>
                {tab.count ? (
                  <View
                    style={{
                      minWidth: 18,
                      height: 18,
                      backgroundColor: "#FF5A1F",
                      borderRadius: 9,
                      alignItems: "center",
                      justifyContent: "center",
                      paddingHorizontal: 5,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 10,
                        color: "#FFFFFF",
                      }}
                    >
                      {tab.count}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default TravelTabs;
