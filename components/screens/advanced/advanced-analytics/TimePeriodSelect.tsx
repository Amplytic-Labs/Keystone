import React, { useState } from "react";
import { View, Text } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Select, useThemeColor } from "heroui-native";
import { TIME_PERIODS } from "./data";
import type { IconName } from "./types";

const StyledFeather = withUniwind(Feather);

type TimePeriodSelectProps = {};

const TimePeriodSelect = ({}: TimePeriodSelectProps) => {
  const surface = useThemeColor("surface");
  const [period, setPeriod] = useState(TIME_PERIODS[1]);

  return (
    <View
      style={{
        paddingHorizontal: 24,
        marginTop: 20,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 12,
          backgroundColor: surface,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <StyledFeather name="calendar" size={18} color="#0E0F0C" />
      </View>
      <View style={{ flex: 1 }}>
        <Text
          className="text-[11px] text-muted-foreground"
          style={{ marginBottom: 4 }}
        >
          Time Period
        </Text>
        <Select
          value={period}
          onValueChange={(v) => {
            if (v) setPeriod(v);
          }}
        >
          <Select.Trigger>
            <Select.Value placeholder="Select period" />
            <Select.TriggerIndicator />
          </Select.Trigger>
          <Select.Portal>
            <Select.Overlay />
            <Select.Content presentation="popover" width="trigger">
              {TIME_PERIODS.map((p) => (
                <Select.Item key={p.value} value={p.value} label={p.label} />
              ))}
            </Select.Content>
          </Select.Portal>
        </Select>
      </View>
    </View>
  );
};

export default TimePeriodSelect;
