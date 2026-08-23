import React from "react";
import { View, Text } from "react-native";
import SearchBar from "./SearchBar";

type EmployeeHeaderProps = {
  searchQuery: string;
  onSearchChange: (text: string) => void;
};

const EmployeeHeader = ({ searchQuery, onSearchChange }: EmployeeHeaderProps) => {
  return (
    <View className="pt-3 pb-4 px-6 gap-5">
      <Text
        className="text-[30px] font-bold text-foreground"
        style={{fontFamily: "SpaceGrotesk-Bold", lineHeight: 36, letterSpacing: -0.75 }}
      >
        Employees
      </Text>
      <SearchBar value={searchQuery} onChangeText={onSearchChange} />
    </View>
  );
};

export default EmployeeHeader;
