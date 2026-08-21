import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import type { Dependent } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type DependentsSectionProps = {
  dependents: Dependent[];
  onAddDependent: () => void;
  canAddDependent: boolean;
};

const DependentsSection = ({
  dependents,
  onAddDependent,
  canAddDependent,
}: DependentsSectionProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const separator = useThemeColor("separator");
  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <View
        className="bg-surface rounded-[24px] p-5"
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 16,
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontWeight: 600,
                fontSize: 16,
                lineHeight: 20,
                color: foreground,
                marginBottom: 2,
              }}
            >
              Covered Dependents
            </Text>
            <Text className="text-[11px] text-muted-foreground">
              {dependents.length} people on your plan
            </Text>
          </View>
        </View>

        <View>
          {dependents.map((dependent, index) => {
            const isLast = index === dependents.length - 1;
            return (
              <View
                key={dependent.id}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  paddingVertical: 12,
                  borderBottomWidth: isLast ? 0 : 1,
                  borderBottomColor: separator,
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#FF5A1F",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 13,
                      fontWeight: 600,
                      color: "#FFFFFF",
                    }}
                  >
                    {dependent.initials}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    className="text-[13px] font-medium text-foreground"
                    style={{fontFamily: "Inter-Medium", lineHeight: 18 }}
                  >
                    {dependent.name}
                  </Text>
                  <Text className="text-[11px] text-muted-foreground">
                    {dependent.relationship}
                  </Text>
                </View>

                <StyledFeather name="check-circle" size={16} color="#22C55E" />
              </View>
            );
          })}
        </View>

        {canAddDependent && (
          <Pressable
            onPress={onAddDependent}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.85 : 1,
              marginTop: 12,
              paddingVertical: 12,
              backgroundColor: background,
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: "#D5D3CC",
              borderRadius: 14,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            })}
          >
            <StyledFeather name="user-plus" size={16} color="#0E0F0C" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                fontWeight: 600,
                color: foreground,
              }}
            >
              Add Dependent
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default DependentsSection;
