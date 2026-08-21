import React, { useState } from "react";
import { View, Text } from "react-native";
import { Slider, useThemeColor } from "heroui-native";
import { formatCurrency } from "./data";

type SalaryRangeBarProps = {
  min: number;
  max: number;
  globalMin?: number;
  globalMax?: number;
  step?: number;
  label?: string;
  onChange?: (range: [number, number]) => void;
  isDisabled?: boolean;
};

const DEFAULT_GLOBAL_MIN = 40000;
const DEFAULT_GLOBAL_MAX = 250000;

const SalaryRangeBar = ({
  min,
  max,
  globalMin = DEFAULT_GLOBAL_MIN,
  globalMax = DEFAULT_GLOBAL_MAX,
  step = 1000,
  label = "Salary Range",
  onChange,
  isDisabled = false,
}: SalaryRangeBarProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const [range, setRange] = useState<[number, number]>([min, max]);

  const handleChange = (next: number | number[]) => {
    if (Array.isArray(next) && next.length >= 2) {
      const nextRange: [number, number] = [next[0], next[1]];
      setRange(nextRange);
      onChange?.(nextRange);
    }
  };

  return (
    <Slider
      value={range}
      onChange={handleChange}
      minValue={globalMin}
      maxValue={globalMax}
      step={step}
      isDisabled={isDisabled}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 11,
            color: mutedForeground,
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          {label}
        </Text>
        <Slider.Output>
          {({ state }) => (
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 13,
                color: foreground,
              }}
            >
              {state.values.map((v) => formatCurrency(v)).join(" - ")}
            </Text>
          )}
        </Slider.Output>
      </View>
      <Slider.Track className="h-2 rounded-full bg-surface-secondary">
        {({ state }) => (
          <>
            <Slider.Fill className="rounded-full bg-accent" />
            {state.values.map((_, i) => (
              <Slider.Thumb
                key={i}
                index={i}
                classNames={{
                  thumbContainer: "w-4 h-4 rounded-full bg-accent",
                  thumbKnob: "bg-accent-foreground rounded-full",
                }}
              />
            ))}
          </>
        )}
      </Slider.Track>
    </Slider>
  );
};

export default SalaryRangeBar;
