import React, { useState } from "react";
import { View, Text, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  SettingsButton,
  SettingsCard,
  SettingsDisplayField,
  SettingsInputField,
  SettingsSectionHeader,
} from "./SettingsControls";
import {
  COMPANY_INFO_DEFAULTS,
  INITIAL_WORKING_DAYS,
  WEEK_DAYS,
} from "./data";
import type { WorkingDays } from "./types";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const GeneralTab = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const border = useThemeColor("border");
  const separator = useThemeColor("separator");
  const [companyName, setCompanyName] = useState(COMPANY_INFO_DEFAULTS.companyName);
  const [regNumber, setRegNumber] = useState(COMPANY_INFO_DEFAULTS.regNumber);
  const [foundedDate, setFoundedDate] = useState(COMPANY_INFO_DEFAULTS.foundedDate);
  const [website, setWebsite] = useState(COMPANY_INFO_DEFAULTS.website);
  const [address, setAddress] = useState(COMPANY_INFO_DEFAULTS.address);
  const [phone, setPhone] = useState(COMPANY_INFO_DEFAULTS.phone);
  const [email, setEmail] = useState(COMPANY_INFO_DEFAULTS.email);
  const [startTime, setStartTime] = useState(COMPANY_INFO_DEFAULTS.startTime);
  const [endTime, setEndTime] = useState(COMPANY_INFO_DEFAULTS.endTime);
  const [timezone, setTimezone] = useState(COMPANY_INFO_DEFAULTS.timezone);
  const [breakDuration, setBreakDuration] = useState(
    COMPANY_INFO_DEFAULTS.breakDuration,
  );
  const [workingDays, setWorkingDays] = useState<WorkingDays>(INITIAL_WORKING_DAYS);

  const toggleDay = (day: keyof WorkingDays) => {
    setWorkingDays((prev) => ({ ...prev, [day]: !prev[day] }));
  };

  return (
    <View style={{ gap: 8 }}>
      <SettingsCard>
        <SettingsSectionHeader title="Company Information" />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
            paddingBottom: 16,
            borderBottomWidth: 1,
            borderBottomColor: separator,
            marginBottom: 16,
          }}
        >
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "#FF5A1F",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="briefcase" size={28} color="#FFFFFF" />
            <View
              style={{
                position: "absolute",
                bottom: -4,
                right: -4,
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: "#0E0F0C",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 2,
                borderColor: "#FFFFFF",
              }}
            >
              <StyledFeather name="camera" size={10} color="#FFFFFF" />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 13,
                color: foreground,
                marginBottom: 2,
              }}
            >
              Company Logo
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              Tap to change
            </Text>
          </View>
        </View>

        <SettingsInputField
          label="Company Name"
          value={companyName}
          onChangeText={setCompanyName}
          iconName="briefcase"
        />
        <SettingsInputField
          label="Registration / Business Number"
          value={regNumber}
          onChangeText={setRegNumber}
          iconName="hash"
        />
        <SettingsDisplayField
          label="Industry"
          value={COMPANY_INFO_DEFAULTS.industry}
          iconName="briefcase"
        />
        <SettingsDisplayField
          label="Company Size"
          value={COMPANY_INFO_DEFAULTS.companySize}
          iconName="users"
        />
        <SettingsInputField
          label="Founded Date"
          value={foundedDate}
          onChangeText={setFoundedDate}
          iconName="calendar"
        />
        <SettingsInputField
          label="Website URL"
          value={website}
          onChangeText={setWebsite}
          iconName="link"
          keyboardType="url"
        />

        <View style={{ paddingTop: 8, paddingBottom: 16 }}>
          <SettingsButton
            label="Update Company Info"
            variant="primary"
            iconName="save"
            fullWidth
          />
        </View>
      </SettingsCard>

      <SettingsCard>
        <SettingsSectionHeader title="Contact Information" />

        <SettingsInputField
          label="Business Address"
          value={address}
          onChangeText={setAddress}
          iconName="map-pin"
          multiline
          placeholder="Enter business address..."
        />
        <SettingsInputField
          label="Business Phone"
          value={phone}
          onChangeText={setPhone}
          iconName="phone"
          keyboardType="phone-pad"
        />
        <SettingsInputField
          label="Business Email"
          value={email}
          onChangeText={setEmail}
          iconName="mail"
          keyboardType="email-address"
        />

        <View style={{ paddingTop: 8, paddingBottom: 16 }}>
          <SettingsButton
            label="Update Contact Info"
            variant="primary"
            iconName="save"
            fullWidth
          />
        </View>
      </SettingsCard>

      <SettingsCard>
        <SettingsSectionHeader title="Working Days & Hours" />

        <View
          style={{
            flexDirection: "row",
            gap: 8,
            marginBottom: 20,
          }}
        >
          {WEEK_DAYS.map((day) => {
            const isOn = workingDays[day.key];
            return (
              <View
                key={day.key}
                onTouchEnd={() => toggleDay(day.key)}
                style={{
                  flex: 1,
                  paddingVertical: 10,
                  paddingHorizontal: 4,
                  borderRadius: 10,
                  backgroundColor: isOn ? "#FF5A1F" : "#F4F2EC",
                  alignItems: "center",
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 12,
                    color: isOn ? "#FFFFFF" : "#8A8A82",
                  }}
                >
                  {day.label}
                </Text>
              </View>
            );
          })}
        </View>

        <View style={{ flexDirection: "row", gap: 12, marginBottom: 14 }}>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: mutedForeground,
                marginBottom: 6,
                letterSpacing: 0.3,
              }}
            >
              Start Time
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#F9F8F6",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border,
                padding: 12,
                gap: 10,
              }}
            >
              <StyledFeather name="clock" size={16} color="#8A8A82" />
              <TextInput
                value={startTime}
                onChangeText={setStartTime}
                style={{
                  flex: 1,
                  fontFamily: "Inter-Regular",
                  fontSize: 14,
                  color: foreground,
                  padding: 0,
                }}
              />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 12,
                color: mutedForeground,
                marginBottom: 6,
                letterSpacing: 0.3,
              }}
            >
              End Time
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                backgroundColor: "#F9F8F6",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: border,
                padding: 12,
                gap: 10,
              }}
            >
              <StyledFeather name="clock" size={16} color="#8A8A82" />
              <TextInput
                value={endTime}
                onChangeText={setEndTime}
                style={{
                  flex: 1,
                  fontFamily: "Inter-Regular",
                  fontSize: 14,
                  color: foreground,
                  padding: 0,
                }}
              />
            </View>
          </View>
        </View>

        <SettingsInputField
          label="Timezone"
          value={timezone}
          onChangeText={setTimezone}
          iconName="globe"
        />
        <SettingsInputField
          label="Break Duration"
          value={breakDuration}
          onChangeText={setBreakDuration}
          iconName="clock"
        />

        <View style={{ paddingTop: 8, paddingBottom: 16 }}>
          <SettingsButton
            label="Update Schedule"
            variant="primary"
            iconName="save"
            fullWidth
          />
        </View>
      </SettingsCard>
    </View>
  );
};

export default GeneralTab;
