import React from "react";
import { View, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";

const StyledFeather = withUniwind(Feather);

type SearchBarProps = {
  value: string;
  onChangeText: (text: string) => void;
};

const SearchBar = ({ value, onChangeText }: SearchBarProps) => {
  return (
    <View className="h-12 px-5 rounded-3xl bg-surface-secondary flex-row items-center gap-3">
      <StyledFeather
        name="search"
        size={18}
        className="text-muted-foreground"
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search employees..."
        placeholderTextColor="#8A8A82"
        autoCapitalize="none"
        autoCorrect={false}
        className="flex-1 text-[14px] text-foreground"
        selectionColor="#FF5A1F"
      />
    </View>
  );
};

export default SearchBar;
