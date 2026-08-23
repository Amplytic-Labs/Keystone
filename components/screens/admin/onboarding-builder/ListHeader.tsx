import React from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ListHeaderProps = {
  onBack: () => void;
  onNewTemplate: () => void;
  searchQuery: string;
  onSearchChange: (text: string) => void;
};

const ListHeader = ({ onBack, onNewTemplate, searchQuery, onSearchChange }: ListHeaderProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const border = useThemeColor("border");
  return (
    <View style={{ paddingHorizontal: 24, paddingTop: 56, paddingBottom: 8 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <Pressable
          onPress={onBack}
          style={({ pressed }) => ({
            width: 40,
            height: 40,
            borderRadius: 12,
            backgroundColor: surface,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.08,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 1,
          })}
        >
          <StyledFeather name="chevron-left" size={18} color="#0E0F0C" />
        </Pressable>

        <Pressable
          onPress={onNewTemplate}
          style={({ pressed }) => ({
            backgroundColor: "#FF5A1F",
            borderRadius: 12,
            paddingVertical: 10,
            paddingHorizontal: 18,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            opacity: pressed ? 0.92 : 1,
            shadowColor: "#FF5A1F",
            shadowOpacity: 0.3,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 2 },
            elevation: 2,
          })}
        >
          <StyledFeather name="plus" size={16} color="#FFFFFF" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 13,
              color: "#FFFFFF",
            }}
          >
            New Template
          </Text>
        </Pressable>
      </View>

      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 28,
          color: foreground,
          marginTop: 16,
          marginBottom: 4,
          lineHeight: 34,
        }}
      >
        Onboarding Workflows
      </Text>
      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 14,
          color: mutedForeground,
        }}
      >
        Design new hire experiences
      </Text>

      <View style={{ flexDirection: "row", gap: 10, marginTop: 20 }}>
        <View
          style={{
            flex: 1,
            backgroundColor: surface,
            borderRadius: 14,
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            borderWidth: 1,
            borderColor: border,
          }}
        >
          <StyledFeather name="search" size={16} color="#8A8A82" />
          <TextInput
            value={searchQuery}
            onChangeText={onSearchChange}
            placeholder="Search templates..."
            placeholderTextColor="#8A8A82"
            style={{
              flex: 1,
              fontFamily: "Inter-Regular",
              fontSize: 14,
              color: foreground,
              padding: 0,
            }}
          />
        </View>
        <Pressable
          style={({ pressed }) => ({
            width: 44,
            height: 44,
            backgroundColor: surface,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: border,
            alignItems: "center",
            justifyContent: "center",
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="filter" size={16} color="#8A8A82" />
        </Pressable>
      </View>
    </View>
  );
};

export default ListHeader;
