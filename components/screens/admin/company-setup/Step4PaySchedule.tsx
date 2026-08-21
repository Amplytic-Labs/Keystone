import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { DropdownField } from "./FormField";
import { PAY_FREQUENCIES, CURRENCIES, SUGGESTED_PAY_DATES } from "./data";

const StyledFeather = withUniwind(Feather);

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
  const [showCurrencyDropdown, setShowCurrencyDropdown] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const selectedCurrency = CURRENCIES.find((c) => c.code === data.currency);
  const selectedFreq = PAY_FREQUENCIES.find((f) => f.value === data.payFrequency);

  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "column", gap: 8 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: "#0E0F0C",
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
                  color: "#0E0F0C",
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
            color: "#0E0F0C",
            letterSpacing: 0.6,
            textTransform: "uppercase",
          }}
        >
          First Pay Date
        </Text>
        <Pressable
          onPress={() => setShowDatePicker(!showDatePicker)}
          hitSlop={4}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              height: 52,
              paddingHorizontal: 18,
              backgroundColor: "#FFFFFF",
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
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 15,
                  color: data.firstPayDate ? "#0E0F0C" : "#C4C4BE",
                }}
              >
                {data.firstPayDate || "Select first pay date..."}
              </Text>
            </View>
            <StyledFeather name="chevron-down" size={18} color="#8A8A82" />
          </View>
        </Pressable>
        {showDatePicker && (
          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              marginTop: 4,
              padding: 12,
              shadowColor: "#0E0F0C",
              shadowOpacity: 0.12,
              shadowRadius: 12,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
              maxHeight: 200,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: "#8A8A82",
                marginBottom: 8,
                paddingLeft: 4,
              }}
            >
              Suggested pay dates:
            </Text>
            <ScrollView style={{ maxHeight: 140 }} showsVerticalScrollIndicator={false}>
              {SUGGESTED_PAY_DATES.map((dateStr) => {
                const isSelected = data.firstPayDate === dateStr;
                return (
                  <Pressable
                    key={dateStr}
                    onPress={() => {
                      onUpdate("firstPayDate", dateStr);
                      setShowDatePicker(false);
                    }}
                    hitSlop={4}
                    style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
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
                          color: "#0E0F0C",
                        }}
                      >
                        {dateStr}
                      </Text>
                      {isSelected && (
                        <StyledFeather name="check" size={16} color="#FF5A1F" />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}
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
                color: "#0E0F0C",
              }}
            >
              Set up pay grades later
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: "#8A8A82",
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
              color: "#8A8A82",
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
                  color: "#8A8A82",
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
                  color: "#8A8A82",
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
                  color: "#8A8A82",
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
