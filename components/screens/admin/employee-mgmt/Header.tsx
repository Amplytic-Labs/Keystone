import React from "react";
import { View, Text, TextInput } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { BackButton } from "@/components/common/BackButton";

const StyledFeather = withUniwind(Feather);

type HeaderProps = {
  searchQuery: string;
  onSearchChange: (value: string) => void;
};

const Header = ({ searchQuery, onSearchChange }: HeaderProps) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: Math.max(16, insets.top + 12),
        paddingHorizontal: 24,
        paddingBottom: 16,
        alignItems: "center",
        gap: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", width: "100%" }}>
        <BackButton onPress={() => {}} />
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 28,
              color: "#0E0F0C",
              letterSpacing: -0.75,
              lineHeight: 34,
            }}
          >
            Employee Management
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: "#8A8A82",
              marginTop: 4,
            }}
          >
            Manage your workforce
          </Text>
        </View>
      </View>

      <View
        style={{
          width: "100%",
          height: 48,
          backgroundColor: "#EBE8E0",
          borderRadius: 24,
          flexDirection: "row",
          alignItems: "center",
          paddingHorizontal: 20,
          gap: 12,
        }}
      >
        <StyledFeather name="search" size={18} color="#8A8A82" />
        <TextInput
          value={searchQuery}
          onChangeText={onSearchChange}
          placeholder="Search employees..."
          placeholderTextColor="#8A8A82"
          style={{
            flex: 1,
            fontFamily: "Inter-Regular",
            fontSize: 14,
            color: "#0E0F0C",
            padding: 0,
          }}
        />
      </View>
    </View>
  );
};

export default Header;
