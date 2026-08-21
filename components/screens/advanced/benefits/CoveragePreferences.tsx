import React, { useState } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Switch, ControlField, Label, Description, Select, useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const PLAN_YEAR_OPTIONS = [
  { value: "2025", label: "2025" },
  { value: "2024", label: "2024" },
  { value: "2023", label: "2023" },
];

const CoveragePreferences = () => {
  const foreground = useThemeColor("foreground");
  const [autoRenew, setAutoRenew] = useState(true);
  const [planYear, setPlanYear] = useState<{ value: string; label: string } | undefined>(
    PLAN_YEAR_OPTIONS[0]
  );

  return (
    <View style={{ paddingHorizontal: 24, paddingBottom: 24 }}>
      <View
        className="bg-surface rounded-[20px] p-4"
        style={{ gap: 14 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <StyledFeather name="sliders" size={16} color="#0E0F0C" />
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 14,
              fontWeight: 600,
              color: foreground,
            }}
          >
            Coverage Preferences
          </Text>
        </View>

        <ControlField
          isSelected={autoRenew}
          onSelectedChange={setAutoRenew}
          animation="disable-all"
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Label>
              <Label.Text
                className="text-[13px] font-medium text-foreground"
                style={{ fontFamily: "Inter-Medium" }}
              >
                Auto-renew coverage
              </Label.Text>
            </Label>
            <Description
              className="text-[11px] text-muted-foreground"
              style={{ marginTop: 2 }}
            >
              Continue benefits into next year
            </Description>
          </View>
          <ControlField.Indicator>
            <Switch className="w-[44px] h-[26px]">
              <Switch.Thumb className="size-[18px]" />
            </Switch>
          </ControlField.Indicator>
        </ControlField>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>
            <Text
              className="text-[13px] font-medium text-foreground"
              style={{ fontFamily: "Inter-Medium" }}
            >
              Plan Year
            </Text>
            <Text
              className="text-[11px] text-muted-foreground"
              style={{ marginTop: 2 }}
            >
              Currently enrolled period
            </Text>
          </View>
          <Select value={planYear} onValueChange={setPlanYear}>
            <Select.Trigger>
              <Select.Value placeholder="Select year" />
              <Select.TriggerIndicator />
            </Select.Trigger>
            <Select.Portal>
              <Select.Overlay />
              <Select.Content presentation="popover" width={120}>
                {PLAN_YEAR_OPTIONS.map((opt) => (
                  <Select.Item key={opt.value} value={opt.value} label={opt.label} />
                ))}
              </Select.Content>
            </Select.Portal>
          </Select>
        </View>
      </View>
    </View>
  );
};

export default CoveragePreferences;
