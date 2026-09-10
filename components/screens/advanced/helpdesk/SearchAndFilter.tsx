import React from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type SearchAndFilterProps = {
  query: string;
  onQueryChange: (text: string) => void;
  placeholder?: string;
}

const SearchAndFilter = ({ query, onQueryChange, placeholder = "Search by subject…" }: SearchAndFilterProps) => {
  const foreground = useThemeColor("foreground");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 12 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: surface,
          borderRadius: 14,
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <StyledFeather name="search" size={18} color="#8A8A82" />
        <TextInput
          value={query}
          onChangeText={onQueryChange}
          placeholder={placeholder}
          placeholderTextColor="#8A8A82"
          style={{
            fontFamily: "Inter-Medium",
            fontSize: 14,
            color: foreground,
            flex: 1,
            padding: 0,
          }}
        />
        {query.length > 0 ? (
          <Pressable onPress={() => onQueryChange("")} hitSlop={8}>
            <StyledFeather name="x" size={16} color="#8A8A82" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
};

export default SearchAndFilter;
