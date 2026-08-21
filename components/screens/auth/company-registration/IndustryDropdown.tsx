import React, { useState } from "react";
import { View, Text, Pressable, FlatList } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

const INDUSTRIES = [
  "Technology",
  "Healthcare",
  "Finance",
  "Education",
  "Retail",
  "Manufacturing",
  "Consulting",
  "Other",
];

type IndustryDropdownProps = {
  value: string;
  onChange: (industry: string) => void;
};

const IndustryDropdown = ({ value, onChange }: IndustryDropdownProps) => {
  const [open, setOpen] = useState(false);

  const toggle = () => setOpen((v) => !v);
  const select = (industry: string) => {
    onChange(industry);
    setOpen(false);
  };

  return (
    <View>
      <Pressable
        onPress={toggle}
        className="w-full h-[52px] px-[18px] bg-surface rounded-2xl flex-row items-center justify-between"
        style={{
          borderWidth: 2,
          borderColor: value ? "#FF5A1F" : "transparent",
          boxShadow: "0 0 0 1px #E3E0D7",
        }}
      >
        <Text
          className="text-[15px] text-left"
          style={{ color: value ? "#0E0F0C" : "#C4C4BE" }}
        >
          {value || "Select industry..."}
        </Text>
        <StyledFeather name="chevron-down" size={18} className="text-muted-foreground" />
      </Pressable>

      {open && (
        <View
          className="absolute top-[calc(100%+4px)] left-0 right-0 bg-surface rounded-2xl overflow-hidden"
          style={{
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.12,
            shadowRadius: 12,
            shadowOffset: { width: 0, height: 8 },
            elevation: 8,
          }}
        >
          {INDUSTRIES.map((industry, idx) => (
            <Pressable
              key={industry}
              onPress={() => select(industry)}
              className="px-[18px] py-3.5"
              style={{
                borderBottomWidth: idx < INDUSTRIES.length - 1 ? 1 : 0,
                borderBottomColor: "#F4F2EC",
                backgroundColor: value === industry ? "#F9F8F5" : "transparent",
              }}
            >
              <Text className="text-[15px] text-foreground">{industry}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
};

export default IndustryDropdown;
