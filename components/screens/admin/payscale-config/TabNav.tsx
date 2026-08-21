import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

export type PayscaleTabKey = "grades" | "structures" | "deductions";

type TabItem = {
  key: PayscaleTabKey;
  label: string;
  iconName: "users" | "briefcase" | "credit-card";
};

const TABS: TabItem[] = [
  { key: "grades", label: "Pay Grades", iconName: "users" },
  { key: "structures", label: "Salary Structures", iconName: "briefcase" },
  { key: "deductions", label: "Deductions", iconName: "credit-card" },
];

type TabNavProps = {
  active: PayscaleTabKey;
  onSelect: (key: PayscaleTabKey) => void;
};

const TabNav = ({ active, onSelect }: TabNavProps) => {
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 8, marginBottom: 20 }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, paddingBottom: 4 }}
      >
        {TABS.map((tab) => {
          const isActive = tab.key === active;
          return (
            <Pressable
              key={tab.key}
              onPress={() => onSelect(tab.key)}
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 12,
                backgroundColor: isActive ? "#0E0F0C" : "transparent",
                borderWidth: 1,
                borderColor: isActive ? "#0E0F0C" : "#E3E0D7",
                opacity: pressed ? 0.9 : 1,
              })}
            >
              <StyledFeather
                name={tab.iconName}
                size={16}
                color={isActive ? "#FFFFFF" : "#8A8A82"}
              />
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 13,
                  color: isActive ? "#FFFFFF" : "#8A8A82",
                }}
              >
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

export default TabNav;
