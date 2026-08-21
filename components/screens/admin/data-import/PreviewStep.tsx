import React from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Select } from "heroui-native";
import {
  MOCK_PREVIEW_DATA,
  TARGET_FIELDS,
  VALID_ROWS,
  WARNING_ROWS,
  ERROR_ROWS,
  type ColumnMapping,
} from "./data";

const StyledFeather = withUniwind(Feather);

type PreviewStepProps = {
  columnMappings: ColumnMapping[];
  onUpdateMapping: (index: number, field: string) => void;
  onContinue: () => void;
};

const StatPill = ({
  count,
  label,
  color,
  iconName,
}: {
  count: number;
  label: string;
  color: string;
  iconName: "check-circle" | "alert-triangle" | "x-circle";
}) => (
  <View style={{ flex: 1, alignItems: "center" }}>
    <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 }}>
      <StyledFeather name={iconName} size={14} color={color} />
      <Text
        style={{
          fontFamily: "SpaceGrotesk-Bold",
          fontSize: 20,
          color,
        }}
      >
        {count}
      </Text>
    </View>
    <Text
      style={{
        fontFamily: "Inter-Regular",
        fontSize: 11,
        color: "#8A8A82",
      }}
    >
      {label}
    </Text>
  </View>
);

const PreviewStep = ({ columnMappings, onUpdateMapping, onContinue }: PreviewStepProps) => {
  const headers = columnMappings.length > 0 ? columnMappings.map((m) => m.sourceColumn) : Object.keys(MOCK_PREVIEW_DATA[0]);

  return (
    <View style={{ paddingHorizontal: 24, marginTop: 20, gap: 16 }}>
      <View
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 16,
          padding: 16,
          flexDirection: "row",
          gap: 16,
        }}
      >
        <StatPill count={VALID_ROWS} label="Valid rows" color="#22C55E" iconName="check-circle" />
        <View style={{ width: 1, backgroundColor: "#E3E0D7" }} />
        <StatPill count={WARNING_ROWS} label="Warnings" color="#F59E0B" iconName="alert-triangle" />
        <View style={{ width: 1, backgroundColor: "#E3E0D7" }} />
        <StatPill count={ERROR_ROWS} label="Errors" color="#EF4444" iconName="x-circle" />
      </View>

      {WARNING_ROWS > 0 && (
        <View
          style={{
            backgroundColor: "#FEF3C7",
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 10,
          }}
        >
          <View style={{ marginTop: 2 }}>
            <StyledFeather name="alert-triangle" size={16} color="#F59E0B" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: "#92400E",
                marginBottom: 4,
              }}
            >
              Warnings detected
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: "#92400E",
              }}
            >
              Row 5: Missing email address
            </Text>
          </View>
        </View>
      )}

      <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
          <StyledFeather name="zap" size={16} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: "#0E0F0C",
            }}
          >
            Map your columns to our fields
          </Text>
        </View>
        {columnMappings.map((mapping, index) => (
          <View
            key={index}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 10,
              borderBottomWidth: index < columnMappings.length - 1 ? 1 : 0,
              borderBottomColor: "#F4F2EC",
            }}
          >
            <View
              style={{
                backgroundColor: "#F4F2EC",
                paddingVertical: 4,
                paddingHorizontal: 10,
                borderRadius: 8,
                minWidth: 100,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 13,
                  color: "#0E0F0C",
                }}
              >
                {mapping.sourceColumn}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Select
                onValueChange={(value) => {
                  const option = Array.isArray(value) ? value[0] : value;
                  onUpdateMapping(index, option?.value ?? "skip");
                }}
              >
                <Select.Trigger>
                  <Select.Value placeholder="Skip column" />
                  <Select.TriggerIndicator />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Overlay />
                  <Select.Content presentation="popover" width="trigger">
                    <Select.Item value="skip" label="Skip column" />
                    {TARGET_FIELDS.map((field) => (
                      <Select.Item key={field.value} value={field.value} label={field.label} />
                    ))}
                  </Select.Content>
                </Select.Portal>
              </Select>
            </View>
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, padding: 16 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#0E0F0C",
            marginBottom: 12,
          }}
        >
          Data Preview (first 5 rows)
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View>
            <View style={{ flexDirection: "row", backgroundColor: "#F4F2EC" }}>
              {headers.map((header) => (
                <View
                  key={header}
                  style={{
                    minWidth: 100,
                    paddingVertical: 10,
                    paddingHorizontal: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: "#E3E0D7",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 11,
                      color: "#8A8A82",
                      textTransform: "uppercase",
                      letterSpacing: 0.3,
                    }}
                  >
                    {header}
                  </Text>
                </View>
              ))}
            </View>
            {MOCK_PREVIEW_DATA.map((row, rowIndex) => (
              <View
                key={rowIndex}
                style={{
                  flexDirection: "row",
                  backgroundColor: rowIndex === 4 ? "rgba(254, 243, 199, 0.12)" : "transparent",
                }}
              >
                {headers.map((header) => {
                  const cell = (row as Record<string, string>)[header];
                  const isEmpty = cell === "";
                  return (
                    <View
                      key={header}
                      style={{
                        minWidth: 100,
                        paddingVertical: 10,
                        paddingHorizontal: 8,
                        borderBottomWidth: 1,
                        borderBottomColor: "#F4F2EC",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "Inter-Regular",
                          fontSize: 12,
                          color: isEmpty ? "#EF4444" : "#0E0F0C",
                          fontStyle: isEmpty ? "italic" : "normal",
                        }}
                        numberOfLines={1}
                      >
                        {isEmpty ? "(empty)" : cell}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <Pressable
        onPress={onContinue}
        style={({ pressed }) => ({
          height: 52,
          backgroundColor: "#0E0F0C",
          borderRadius: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          marginTop: 8,
          opacity: pressed ? 0.92 : 1,
        })}
      >
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 14,
            color: "#FFFFFF",
          }}
        >
          Continue
        </Text>
        <StyledFeather name="arrow-right" size={18} color="#FFFFFF" />
      </Pressable>
    </View>
  );
};

export default PreviewStep;
