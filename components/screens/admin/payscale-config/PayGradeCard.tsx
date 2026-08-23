import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Card, useThemeColor } from "heroui-native";
import SalaryRangeBar from "./SalaryRangeBar";
import { type PayGrade, formatCurrency } from "./data";

const StyledFeather = withUniwind(Feather);

type PayGradeCardProps = {
  grade: PayGrade;
};

const PayGradeCard = ({ grade }: PayGradeCardProps) => {
  const background = useThemeColor("background");

  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const [range, setRange] = useState<[number, number]>([grade.minSalary, grade.maxSalary]);
  const midPoint = Math.round((range[0] + range[1]) / 2);

  return (
    <Card variant="default" className="rounded-[20px]">
      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
          <View style={{ gap: 4, flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 16,
                  color: foreground,
                }}
              >
                {grade.id}
              </Text>
              <View
                style={{
                  backgroundColor: "rgba(255, 90, 31, 0.1)",
                  paddingVertical: 2,
                  paddingHorizontal: 8,
                  borderRadius: 6,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 13,
                    color: accent,
                  }}
                >
                  {grade.title}
                </Text>
              </View>
            </View>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 12,
                color: mutedForeground,
              }}
            >
              {grade.level}
            </Text>
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              backgroundColor: background,
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 8,
            }}
          >
            <StyledFeather name="users" size={14} color="#8A8A82" />
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 13,
                color: foreground,
              }}
            >
              {grade.employees}
            </Text>
          </View>
        </View>

        <SalaryRangeBar
          min={grade.minSalary}
          max={grade.maxSalary}
          onChange={setRange}
        />

        <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "center" }}>
          <View style={{ gap: 2, alignItems: "flex-end" }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                color: mutedForeground,
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Mid Point
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 14,
                color: accent,
              }}
            >
              {formatCurrency(midPoint)}
            </Text>
          </View>
        </View>

        <Pressable
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            paddingVertical: 8,
            paddingHorizontal: 8,
            backgroundColor: background,
            borderRadius: 10,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="edit-3" size={14} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: mutedForeground,
            }}
          >
            Edit Grade
          </Text>
        </Pressable>
      </View>
    </Card>
  );
};

export default PayGradeCard;
