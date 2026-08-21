import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { RECOGNITION_TABS, type RecognitionTabId } from "./data";

const StyledFeather = withUniwind(Feather);

type RecognitionTabsProps = {
  activeTab: RecognitionTabId;
  onChange: (tab: RecognitionTabId) => void;
};

const RecognitionTabs = ({ activeTab, onChange }: RecognitionTabsProps) => {
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
      <View
        className="bg-surface rounded-2xl"
        style={{ padding: 4, flexDirection: "row", gap: 4 }}
      >
        {RECOGNITION_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <Pressable
              key={tab.id}
              onPress={() => onChange(tab.id)}
              hitSlop={4}
              style={({ pressed }) => ({
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 10,
                backgroundColor: active ? "#0E0F0C" : "transparent",
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <StyledFeather
                name={tab.iconName}
                size={15}
                color={active ? "#FFFFFF" : "#8A8A82"}
              />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: active ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default RecognitionTabs;
