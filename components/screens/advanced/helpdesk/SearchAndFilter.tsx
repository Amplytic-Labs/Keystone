import React from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type SearchAndFilterProps = {
  query: string;
  onQueryChange: (text: string) => void;
  onFilterPress?: () => void;
};

const SearchAndFilter = ({ query, onQueryChange, onFilterPress }: SearchAndFilterProps) => {
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <View
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            backgroundColor: "#FFFFFF",
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 12,
          }}
        >
          <StyledFeather name="search" size={18} color="#8A8A82" />
          <TextInput
            value={query}
            onChangeText={onQueryChange}
            placeholder="Search tickets..."
            placeholderTextColor="#8A8A82"
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 14,
              color: "#0E0F0C",
              flex: 1,
              padding: 0,
            }}
          />
        </View>

        <Pressable
          onPress={onFilterPress}
          hitSlop={8}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              backgroundColor: "#FFFFFF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="filter" size={18} color="#0E0F0C" />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default SearchAndFilter;
