import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { IMPORT_TYPES, type ImportType } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ImportTypeListProps = {
  onSelect: (type: ImportType) => void;
};

const ImportTypeList = ({ onSelect }: ImportTypeListProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  return (
    <View style={{ paddingHorizontal: 24, marginTop: 24, gap: 12 }}>
      {IMPORT_TYPES.map((type) => (
        <Pressable
          key={type.id}
          onPress={() => onSelect(type)}
          style={({ pressed }) => ({
            backgroundColor: surface,
            borderRadius: 20,
            padding: 18,
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            opacity: pressed ? 0.92 : 1,
            shadowColor: "#0E0F0C",
            shadowOpacity: 0.04,
            shadowRadius: 3,
            shadowOffset: { width: 0, height: 1 },
            elevation: 1,
          })}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 16,
              backgroundColor: "#FFF5EF",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name={type.iconName} size={24} color="#FF5A1F" />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 15,
                  color: foreground,
                }}
              >
                {type.title}
              </Text>
              <Text style={{ fontSize: 16 }}>{type.emoji}</Text>
            </View>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: mutedForeground,
              }}
            >
              {type.description}
            </Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
              {type.fields.slice(0, 3).map((field) => (
                <View
                  key={field}
                  style={{
                    backgroundColor: background,
                    paddingVertical: 3,
                    paddingHorizontal: 8,
                    borderRadius: 8,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 11,
                      color: mutedForeground,
                    }}
                  >
                    {field}
                  </Text>
                </View>
              ))}
              {type.fields.length > 3 && (
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 11,
                    color: accent,
                    paddingVertical: 3,
                    paddingHorizontal: 8,
                  }}
                >
                  +{type.fields.length - 3} more
                </Text>
              )}
            </View>
          </View>
          <StyledFeather name="chevron-right" size={20} color="#C4C4BE" />
        </Pressable>
      ))}
    </View>
  );
};

export default ImportTypeList;
