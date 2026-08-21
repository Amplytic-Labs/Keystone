import React, { useState } from "react";
import { View, Text, Modal, Pressable } from "react-native";
import { Switch, ControlField, Label, Description, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  SettingsBadge,
  SettingsButton,
  SettingsCard,
  SettingsInputField,
  SettingsSectionHeader,
} from "./SettingsControls";
import {
  HOLIDAYS,
  INITIAL_DOCUMENT_POLICIES,
  TIME_OFF_POLICIES,
} from "./data";
import type { DocumentPolicy, Holiday } from "./types";

const StyledFeather = withUniwind(Feather);

const PoliciesHolidaysTab = () => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const [timeOffPolicies] = useState(TIME_OFF_POLICIES);
  const [holidays, setHolidays] = useState<Holiday[]>(HOLIDAYS);
  const [documentPolicies, setDocumentPolicies] = useState<DocumentPolicy[]>(
    INITIAL_DOCUMENT_POLICIES,
  );
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [newHoliday, setNewHoliday] = useState({ name: "", date: "" });

  const toggleDocPolicy = (id: string) => {
    setDocumentPolicies((policies) =>
      policies.map((p) =>
        p.id === id ? { ...p, enabled: !p.enabled } : p,
      ),
    );
  };

  const closeModal = () => {
    setShowHolidayModal(false);
    setNewHoliday({ name: "", date: "" });
  };

  const handleAddHoliday = () => {
    if (!newHoliday.name.trim() || !newHoliday.date) return;
    setHolidays([
      ...holidays,
      { id: Date.now().toString(), name: newHoliday.name, date: newHoliday.date },
    ]);
    closeModal();
  };

  const deleteHoliday = (id: string) => {
    setHolidays(holidays.filter((h) => h.id !== id));
  };

  return (
    <View style={{ gap: 8 }}>
      <SettingsCard>
        <SettingsSectionHeader title="Time Off Policies" />

        {timeOffPolicies.map((policy, index) => (
          <View
            key={policy.id}
            style={{
              paddingVertical: 14,
              borderBottomWidth: index < timeOffPolicies.length - 1 ? 1 : 0,
              borderBottomColor: separator,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 15,
                    color: foreground,
                    lineHeight: 20,
                    marginBottom: 4,
                  }}
                >
                  {policy.name}
                </Text>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <SettingsBadge
                    text={`${policy.days}${policy.period}`}
                    color="#FF5A1F"
                  />
                  {policy.details ? (
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 12,
                        color: mutedForeground,
                      }}
                    >
                      • {policy.details}
                    </Text>
                  ) : null}
                </View>
              </View>
              <SettingsButton
                label="Edit"
                variant="ghost"
                size="small"
                iconName="edit-2"
              />
            </View>
          </View>
        ))}
      </SettingsCard>

      <SettingsCard>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingVertical: 16,
            paddingHorizontal: 4,
            paddingBottom: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              color: mutedForeground,
              letterSpacing: 1.5,
              textTransform: "uppercase",
            }}
          >
            Company Holidays (2026)
          </Text>
          <SettingsBadge text={`${holidays.length} days`} color="#0E0F0C" />
        </View>

        {holidays.map((holiday, index) => (
          <View
            key={holiday.id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingVertical: 12,
              borderBottomWidth: index < holidays.length - 1 ? 1 : 0,
              borderBottomColor: separator,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                flex: 1,
              }}
            >
              <View
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  backgroundColor: "#FFF7ED",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name="calendar" size={16} color="#FF5A1F" />
              </View>
              <View>
                <Text
                  style={{
                    fontFamily: "Inter-Medium",
                    fontSize: 14,
                    color: foreground,
                  }}
                >
                  {holiday.name}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: mutedForeground,
                    marginTop: 2,
                  }}
                >
                  {holiday.date}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={() => deleteHoliday(holiday.id)}
              hitSlop={6}
              style={({ pressed }) => ({ opacity: pressed ? 1 : 0.5 })}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <StyledFeather name="x-circle" size={16} color="#DC2626" />
              </View>
            </Pressable>
          </View>
        ))}

        <View style={{ paddingTop: 16, paddingBottom: 16 }}>
          <SettingsButton
            label="Add Holiday"
            variant="outline"
            iconName="plus"
            fullWidth
            onPress={() => setShowHolidayModal(true)}
          />
        </View>
      </SettingsCard>

      <SettingsCard>
        <SettingsSectionHeader title="Document Policies" />

        {documentPolicies.map((policy, index) => (
            <ControlField
              isSelected={policy.enabled}
              onSelectedChange={() => toggleDocPolicy(policy.id)}
              animation="disable-all"
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                paddingVertical: 14,
                borderBottomWidth: index < documentPolicies.length - 1 ? 1 : 0,
                borderBottomColor: separator,
              }}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Label>
                  <Label.Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 14,
                      color: foreground,
                      marginBottom: 2,
                    }}
                  >
                    {policy.name}
                  </Label.Text>
                </Label>
                <Description
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: mutedForeground,
                  }}
                >
                  {policy.description}
                </Description>
              </View>
              <ControlField.Indicator>
                <Switch className="w-[44px] h-[26px]">
                  <Switch.Thumb className="w-[20px] h-[20px]" />
                </Switch>
              </ControlField.Indicator>
            </ControlField>
        ))}
      </SettingsCard>

      <Modal
        visible={showHolidayModal}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            alignItems: "center",
            justifyContent: "center",
            padding: 24,
          }}
        >
          <View
            style={{
              backgroundColor: surface,
              borderRadius: 24,
              padding: 24,
              width: "100%",
              maxWidth: 340,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 20,
                color: foreground,
                marginBottom: 20,
              }}
            >
              Add Holiday
            </Text>

            <SettingsInputField
              label="Holiday Name *"
              value={newHoliday.name}
              onChangeText={(v) => setNewHoliday({ ...newHoliday, name: v })}
              placeholder="e.g., Company Anniversary"
              iconName="calendar"
            />
            <SettingsInputField
              label="Date *"
              value={newHoliday.date}
              onChangeText={(v) => setNewHoliday({ ...newHoliday, date: v })}
              iconName="calendar"
            />

            <View style={{ flexDirection: "row", gap: 12, marginTop: 4 }}>
              <View style={{ flex: 1 }}>
                <SettingsButton
                  label="Cancel"
                  variant="outline"
                  fullWidth
                  onPress={closeModal}
                />
              </View>
              <View style={{ flex: 1 }}>
                <SettingsButton
                  label="Add Holiday"
                  variant="primary"
                  fullWidth
                  onPress={handleAddHoliday}
                />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default PoliciesHolidaysTab;
