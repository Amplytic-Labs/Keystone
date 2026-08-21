import React from "react";
import { View, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

const SearchBar = ({
  value,
  onChangeText,
  placeholder = "Search documents...",
}: SearchBarProps) => {
  const foreground = useThemeColor("foreground");
  return (
    <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
      <View
        className="bg-surface rounded-2xl"
        style={{
          height: 48,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 16,
        }}
      >
        <StyledFeather name="search" size={18} color="#8A8A82" />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#8A8A82"
          style={{
            flex: 1,
            marginLeft: 12,
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: foreground,
            padding: 0,
          }}
        />
      </View>
    </View>
  );
};

export default SearchBar;
