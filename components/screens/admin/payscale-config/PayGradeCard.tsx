import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { Card } from "heroui-native";
import SalaryRangeBar from "./SalaryRangeBar";
import { type PayGrade, formatCurrency } from "./data";

const StyledFeather = withUniwind(Feather);

type PayGradeCardProps = {
  grade: PayGrade;
};

const PayGradeCard = ({ grade }: PayGradeCardProps) => {
  const midPoint = Math.round((grade.minSalary + grade.maxSalary) / 2);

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
                  color: "#0E0F0C",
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
                    color: "#FF5A1F",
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
                color: "#8A8A82",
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
              backgroundColor: "#F4F2EC",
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
                color: "#0E0F0C",
              }}
            >
              {grade.employees}
            </Text>
          </View>
        </View>

        <SalaryRangeBar min={grade.minSalary} max={grade.maxSalary} />

        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ gap: 2 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                color: "#8A8A82",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Range
            </Text>
            <Text
              style={{
                fontFamily: "SpaceGrotesk-SemiBold",
                fontSize: 14,
                color: "#0E0F0C",
              }}
            >
              {formatCurrency(grade.minSalary)} - {formatCurrency(grade.maxSalary)}
            </Text>
          </View>

          <View style={{ gap: 2, alignItems: "flex-end" }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                color: "#8A8A82",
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
                color: "#FF5A1F",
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
            backgroundColor: "#F4F2EC",
            borderRadius: 10,
            opacity: pressed ? 0.85 : 1,
          })}
        >
          <StyledFeather name="edit-3" size={14} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: "#8A8A82",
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
