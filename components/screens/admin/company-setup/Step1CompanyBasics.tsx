import React, { useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import FormField, { DropdownField } from "./FormField";
import { INDUSTRIES, COMPANY_SIZES } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type Step1Data = {
  companyName: string;
  industry: string;
  companySize: string;
  country: string;
  logoUploaded: boolean;
};

type Step1CompanyBasicsProps = {
  data: Step1Data;
  onUpdate: (field: string, value: string | boolean) => void;
};

const Step1CompanyBasics = ({ data, onUpdate }: Step1CompanyBasicsProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const [showIndustryDropdown, setShowIndustryDropdown] = useState(false);

  return (
    <View style={{ gap: 14 }}>
      <FormField
        label="Company Name"
        value={data.companyName}
        onChangeText={(v) => onUpdate("companyName", v)}
        placeholder="Acme Corporation"
        iconName="briefcase"
        filled={!!data.companyName}
        trailingIcon={data.companyName ? "check" : null}
        trailingIconColor="#FF5A1F"
      />

      <DropdownField
        label="Industry"
        value={data.industry}
        placeholder="Select your industry..."
        open={showIndustryDropdown}
        onToggle={() => setShowIndustryDropdown(!showIndustryDropdown)}
        options={INDUSTRIES}
        onSelect={(option) => {
          onUpdate("industry", option);
          setShowIndustryDropdown(false);
        }}
        filled={!!data.industry}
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
          Company Size
        </Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
          {COMPANY_SIZES.map((size) => {
            const isSelected = data.companySize === size;
            return (
              <Pressable
                key={size}
                onPress={() => onUpdate("companySize", size)}
                hitSlop={4}
                style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}
              >
                <View
                  style={{
                    width: (354 - 10) / 2,
                    height: 48,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: isSelected ? "transparent" : "#E3E0D7",
                    backgroundColor: isSelected ? "#0E0F0C" : "#FFFFFF",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <StyledFeather
                    name="users"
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
                    {size} employees
                  </Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </View>

      <FormField
        label="Country / Region"
        value={data.country}
        onChangeText={(v) => onUpdate("country", v)}
        placeholder="United States"
        iconName="globe"
        filled={!!data.country}
        trailingIcon={data.country ? "check" : null}
        trailingIconColor="#FF5A1F"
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
          Company Logo{" "}
          <Text
            style={{
              color: mutedForeground,
              fontFamily: "Inter-Regular",
              textTransform: "none",
            }}
          >
            (Optional)
          </Text>
        </Text>
        <Pressable
          onPress={() => onUpdate("logoUploaded", true)}
          hitSlop={4}
          style={({ pressed }) => ({ opacity: pressed ? 0.85 : 1 })}
        >
          <View
            style={{
              height: data.logoUploaded ? 80 : 120,
              backgroundColor: data.logoUploaded ? "#FFF5ED" : "#FFFFFF",
              borderRadius: 16,
              borderWidth: 2,
              borderStyle: "dashed",
              borderColor: data.logoUploaded ? "#FF5A1F" : "#E3E0D7",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
            }}
          >
            {data.logoUploaded ? (
              <>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 12,
                    backgroundColor: "#FF5A1F",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-Bold",
                      fontSize: 18,
                      color: "#FFFFFF",
                    }}
                  >
                    {data.companyName
                      ? data.companyName.charAt(0).toUpperCase()
                      : "A"}
                  </Text>
                </View>
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 13,
                    color: accent,
                  }}
                >
                  Logo uploaded
                </Text>
              </>
            ) : (
              <>
                <StyledFeather name="camera" size={24} color="#8A8A82" />
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 13,
                    color: mutedForeground,
                  }}
                >
                  Drag and drop or click to upload
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: "#C4C4BE",
                  }}
                >
                  PNG, JPG up to 2MB
                </Text>
              </>
            )}
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default Step1CompanyBasics;
