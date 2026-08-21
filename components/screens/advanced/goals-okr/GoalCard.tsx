import React from "react";
import { View, Text } from "react-native";
import { Card, Slider } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import KeyResultItem from "./KeyResultItem";
import { getStatusStyle, getProgressColor, type Goal } from "./data";

const StyledFeather = withUniwind(Feather);

type GoalCardProps = {
  goal: Goal;
  isManagerView: boolean;
  onRateChange?: (krIndex: number, rating: number) => void;
};

const GoalCard = ({ goal, isManagerView, onRateChange }: GoalCardProps) => {
  const statusStyle = getStatusStyle(goal.status);
  const totalWeight = goal.keyResults.reduce((sum, kr) => sum + kr.weight, 0);
  const isWeightComplete = totalWeight === 100;
  const progressColor = getProgressColor(goal.status);

  return (
    <Card
      className="bg-surface"
      style={{ borderRadius: 20, padding: 18, gap: 14 }}
    >
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1, paddingRight: 12 }}>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 16,
              color: "#0E0F0C",
              lineHeight: 22,
            }}
          >
            {goal.title}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: "#8A8A82",
              marginTop: 4,
              lineHeight: 16,
            }}
          >
            {goal.description}
          </Text>
        </View>
        <View
          style={{
            backgroundColor: statusStyle.bg,
            borderRadius: 9999,
            paddingHorizontal: 10,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 11,
              color: statusStyle.color,
            }}
          >
            {statusStyle.text}
          </Text>
        </View>
      </View>

      {goal.finalRating !== undefined ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: "rgba(255, 90, 31, 0.08)",
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 8,
          }}
        >
          <StyledFeather name="award" size={16} color="#FF5A1F" />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: "#8A8A82",
            }}
          >
            Final Rating:
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-Bold",
              fontSize: 16,
              color: "#FF5A1F",
            }}
          >
            {goal.finalRating.toFixed(1)}
          </Text>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: "#8A8A82",
            }}
          >
            / 5.0
          </Text>
        </View>
      ) : null}

      <View style={{ paddingLeft: 4, gap: 4 }}>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-SemiBold",
              fontSize: 12,
              color: "#0E0F0C",
            }}
          >
            Key Results
          </Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 11,
                color: isWeightComplete ? "#22C55E" : "#FF5A1F",
              }}
            >
              Weights: {totalWeight}/100%
            </Text>
            {!isWeightComplete ? (
              <Text style={{ fontSize: 10, color: "#FF5A1F" }}>⚠</Text>
            ) : null}
          </View>
        </View>

        {goal.keyResults.map((kr, idx) => (
          <KeyResultItem
            key={idx}
            kr={kr}
            index={idx}
            total={goal.keyResults.length}
            showRating={isManagerView}
            onRateChange={onRateChange ? (rating) => onRateChange(idx, rating) : undefined}
          />
        ))}
      </View>

      <View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            marginBottom: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: "#8A8A82",
            }}
          >
            Progress
          </Text>
          <Text
            style={{
              fontFamily: "SpaceGrotesk-SemiBold",
              fontSize: 13,
              color: "#0E0F0C",
            }}
          >
            {goal.progress}%
          </Text>
        </View>
        <Slider
          defaultValue={goal.progress}
          isDisabled
          animation="disable-all"
        >
          <Slider.Track className="h-2 rounded-full bg-background">
            <Slider.Fill
              className="rounded-full"
              style={{ backgroundColor: progressColor }}
            />
          </Slider.Track>
        </Slider>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 4,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: 10,
              backgroundColor: "#0E0F0C",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Bold",
                fontSize: 10,
                color: "#FFFFFF",
              }}
            >
              {goal.ownerAvatar}
            </Text>
          </View>
          <Text
            style={{
              fontFamily: "Inter-Medium",
              fontSize: 12,
              color: "#0E0F0C",
            }}
          >
            {goal.owner}
          </Text>
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
          <StyledFeather name="clock" size={13} color="#8A8A82" />
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 12,
              color: "#8A8A82",
            }}
          >
            {goal.dueDate}
          </Text>
        </View>
      </View>
    </Card>
  );
};

export default GoalCard;
