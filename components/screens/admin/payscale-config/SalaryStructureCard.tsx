import React, { useState } from "react";
import { View, Text } from "react-native";
import { Card, Slider, useThemeColor } from "heroui-native";
import {
  type SalaryStructure,
  formatCurrency,
  formatAllowance,
  formatPercent,
} from "./data";

type SalaryStructureCardProps = {
  structure: SalaryStructure;
};

const BASE_MIN = 30000;
const BASE_MAX = 200000;
const BASE_STEP = 1000;

const BONUS_MIN = 0;
const BONUS_MAX = 50;
const BONUS_STEP = 1;

const ALLOWANCE_MIN = 0;
const ALLOWANCE_MAX = 30000;
const ALLOWANCE_STEP = 500;

const SalaryStructureCard = ({ structure }: SalaryStructureCardProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const [baseRange, setBaseRange] = useState<[number, number]>([
    structure.baseMin,
    structure.baseMax,
  ]);
  const [bonusRange, setBonusRange] = useState<[number, number]>([
    structure.bonusMin,
    structure.bonusMax,
  ]);
  const [allowance, setAllowance] = useState<number>(structure.allowance);

  const handleBaseChange = (next: number | number[]) => {
    if (Array.isArray(next) && next.length >= 2) {
      setBaseRange([next[0], next[1]]);
    }
  };

  const handleBonusChange = (next: number | number[]) => {
    if (Array.isArray(next) && next.length >= 2) {
      setBonusRange([next[0], next[1]]);
    }
  };

  const handleAllowanceChange = (next: number | number[]) => {
    if (typeof next === "number") {
      setAllowance(next);
    }
  };

  return (
    <Card variant="default" className="rounded-[20px] bg-surface">
      <View style={{ padding: 16, gap: 16 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 14,
              color: foreground,
              flex: 1,
            }}
            numberOfLines={1}
          >
            {structure.role}
          </Text>
          <View
            style={{
              backgroundColor: "rgba(255, 90, 31, 0.1)",
              paddingVertical: 3,
              paddingHorizontal: 8,
              borderRadius: 6,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 12,
                color: accent,
              }}
            >
              {formatCurrency(baseRange[0])} - {formatCurrency(baseRange[1])}
            </Text>
          </View>
        </View>

        <Slider
          value={baseRange}
          onChange={handleBaseChange}
          minValue={BASE_MIN}
          maxValue={BASE_MAX}
          step={BASE_STEP}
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
              Base Salary
            </Text>
            <Slider.Output>
              {({ state }) => (
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 12,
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

        <Slider
          value={bonusRange}
          onChange={handleBonusChange}
          minValue={BONUS_MIN}
          maxValue={BONUS_MAX}
          step={BONUS_STEP}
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
              Variable Bonus %
            </Text>
            <Slider.Output>
              {({ state }) => (
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 12,
                    color: foreground,
                  }}
                >
                  {state.values.map((v) => formatPercent(v)).join(" - ")}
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

        <Slider
          value={allowance}
          onChange={handleAllowanceChange}
          minValue={ALLOWANCE_MIN}
          maxValue={ALLOWANCE_MAX}
          step={ALLOWANCE_STEP}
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
              Allowance
            </Text>
            <Slider.Output>
              {({ state }) => (
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 12,
                    color: foreground,
                  }}
                >
                  {formatAllowance(state.values[0])}
                </Text>
              )}
            </Slider.Output>
          </View>
          <Slider.Track className="h-2 rounded-full bg-surface-secondary">
            <Slider.Fill className="rounded-full bg-accent" />
            <Slider.Thumb
              classNames={{
                thumbContainer: "w-4 h-4 rounded-full bg-accent",
                thumbKnob: "bg-accent-foreground rounded-full",
              }}
            />
          </Slider.Track>
        </Slider>
      </View>
    </Card>
  );
};

export default SalaryStructureCard;
