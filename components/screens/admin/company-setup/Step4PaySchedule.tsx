import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Select, useThemeColor } from "heroui-native";
import { DropdownField } from "./FormField";
import { PAY_FREQUENCIES, CURRENCIES, SUGGESTED_PAY_DATES } from "./data";

const StyledFeather = withUniwind(Feather);

type PayDateOption = {
  value: string;
  label: string;
};

type Step4Data = {
  payFrequency: string;
  currency: string;
  firstPayDate: string;
  setupPayscaleLater: boolean;
};

type Step4PayScheduleProps = {
  data: Step4Data;
  onUpdate: (field: string, value: string | boolean) => void;
};

const Step4PaySchedule = ({ data, onUpdate }: Step4PayScheduleProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);

  const selectedCurrency = CURRENCIES.find((c) => c.code === data.currency);
  const selectedFreq = PAY_FREQUENCIES.find((f) => f.value === data.payFrequency);
  const payDateOptions: PayDateOption[] = SUGGESTED_PAY_DATES.map((d) => ({ value: d, label: d }));
  const selectedPayDate: PayDateOption | undefined = data.firstPayDate
    ? { value: data.firstPayDate, label: data.firstPayDate }
    : undefined;

  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "column", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          Pay Frequency
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {PAY_FREQUENCIES.map((freq) => {
            const isSelected = data.payFrequency === freq.value;
            return (
              <Pressable
                key={freq.value}
                onPress={() => onUpdate("payFrequency", freq.value)}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
              >
                <View
                  style={{
                    width: (354 - 10) / 2,
                    borderRadius: 14,
                    paddingVertical: 14,
                    paddingHorizontal: 12,
                    backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                    borderWidth: 1,
                    borderColor: isSelected ? "transparent" : "#E3E0D7",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 4,
                    }}
                  >
                    <StyledFeather
                      name="clock"
                      size={16}
                      color={isSelected ? "#FFFFFF" : "#0E0F0C"}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter-SemiBold",
                        fontSize: 14,
                        color: isSelected ? "#FFFFFF" : "#0E0F0C",
                      }}
                    >
                      {freq.label}
                    </Text>
                  </View>
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 11,
                      color: isSelected ? "#FFFFFF" : "#8A8A82",
                      opacity: isSelected ? 0.7 : 0.6,
                      marginLeft: 24,
                    }}
                  >
                    {freq.description}
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <DropdownField
        label="Currency"
        value={data.currency}
        placeholder="Select currency..."
        open={showCurrencyDropdown}
        onToggle={() => setShowCurrencyDropdown(!showCurrencyDropdown)}
        options={CURRENCIES.map((c) => c.code)}
        onSelect={(code) => {
          onUpdate("currency", code);
          setShowCurrencyDropdown(false);
        }}
        filled={!!data.currency}
        leadingIcon="dollar-sign"
        renderOption={(option, isSelected) => {
          const c = CURRENCIES.find((cur) => cur.code === option);
          return (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 14,
                paddingHorizontal: 18,
                backgroundColor: isSelected ? "#FFF5ED" : "transparent",
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 15,
                  color: foreground,
                }}
              >
                {c?.symbol} {c?.code} - {c?.name}
              </Text>
              {isSelected && (
                <StyledFeather name="check" size={16} color="#FF5A1F" />
              )}
            </View>
          );
        }}
      />

      <View style={{ flexDirection: "column", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          First Pay Date
        </Text>
        <Select
          animation="disable-all"
          value={selectedPayDate}
          onValueChange={(option) => {
            if (option) {
              onUpdate("firstPayDate", (option as PayDateOption).value);
            }
          }}
        >
          <Select.Trigger variant="unstyled">
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                height: 52,
                paddingHorizontal: 18,
                backgroundColor: surface,
                borderRadius: 16,
                borderWidth: 2,
                borderColor: data.firstPayDate ? "#FF5A1F" : "transparent",
              }}
            >
              <View
                style={{
                  flex: 1,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <StyledFeather
                  name="calendar"
                  size={18}
                  color={data.firstPayDate ? "#FF5A1F" : "#8A8A82"}
                />
                <Select.Value
                  placeholder="Select first pay date..."
                  className="text-[15px] text-foreground"
                />
              </View>
              <Select.TriggerIndicator />
            </View>
          </Select.Trigger>
          <Select.Portal>
            <Select.Overlay />
            <Select.Content presentation="popover" width="trigger" placement="bottom">
              <Select.ListLabel className="mb-2">Suggested pay dates</Select.ListLabel>
              <ScrollView style={{ maxHeight: 200 }} showsVerticalScrollIndicator={false}>
                {payDateOptions.map((option) => {
                  const isSelected = option.value === data.firstPayDate;
                  return (
                    <Select.Item
                      key={option.value}
                      value={option.value}
                      label={option.label}
                    >
                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "space-between",
                          paddingVertical: 10,
                          paddingHorizontal: 14,
                          borderRadius: 10,
                          backgroundColor: isSelected ? "#FFF5ED" : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: "Inter-Regular",
                            fontSize: 14,
                            color: foreground,
                          }}
                        >
                          {option.label}
                        </Text>
                        {isSelected && (
                          <StyledFeather name="check" size={16} color="#FF5A1F" />
                        )}
                      </View>
                      <Select.ItemIndicator />
                    </Select.Item>
                  );
                })}
              </ScrollView>
            </Select.Content>
          </Select.Portal>
        </Select>
      </View>

      <Pressable
        onPress={() =>
          onUpdate("setupPayscaleLater", !data.setupPayscaleLater)
        }
        hitSlop={4}
        style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
      >
        <View
          style={{
            padding: 16,
            backgroundColor: data.setupPayscaleLater ? "#FFF5ED" : "#FFFFFF",
            borderRadius: 16,
            borderWidth: 1,
            borderColor: data.setupPayscaleLater ? "#FF5A1F" : "#E3E0D7",
            flexDirection: "row",
            alignItems: "flex-start",
            gap: 12,
          }}
        >
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 6,
              borderWidth: 2,
              borderColor: data.setupPayscaleLater ? "#FF5A1F" : "#E3E0D7",
              backgroundColor: data.setupPayscaleLater ? "#FF5A1F" : "transparent",
              alignItems: "center",
              justifyContent: "center",
              marginTop: 2,
            }}
          >
            {data.setupPayscaleLater && (
              <StyledFeather name="check" size={14} color="#FFFFFF" />
            )}
          </View>
          <View style={{ gap: 4, flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 14,
                color: foreground,
              }}
            >
              Set up pay grades later
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: mutedForeground,
                lineHeight: 18,
              }}
            >
              You can configure detailed salary bands and compensation structures after completing setup.
            </Text>
          </View>
        </View>
      </Pressable>

      {data.payFrequency && data.currency && data.firstPayDate && (
        <View
          style={{
            backgroundColor: "#0E0F0C",
            borderRadius: 16,
            padding: 16,
            gap: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: mutedForeground,
              letterSpacing: 0.5,
              textTransform: "uppercase",
            }}
          >
            Pay Schedule Summary
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <View style={{ flexBasis: "48%" }}>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  marginBottom: 2,
                }}
              >
                Frequency
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                {selectedFreq?.label}
              </Text>
            </View>
            <View style={{ flexBasis: "48%" }}>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  marginBottom: 2,
                }}
              >
                Currency
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                {selectedCurrency?.symbol} {data.currency}
              </Text>
            </View>
            <View style={{ flexBasis: "100%" }}>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 11,
                  color: mutedForeground,
                  marginBottom: 2,
                }}
              >
                First Pay Date
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-SemiBold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                {data.firstPayDate}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
};

export default Step4PaySchedule;
