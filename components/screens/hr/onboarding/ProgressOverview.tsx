import React from "react";
import { View, Text } from "react-native";
import { Slider, useThemeColor } from "heroui-native";

type ProgressOverviewProps = {
  completedTasks: number;
  totalTasks: number;
};

const ProgressOverview = ({ completedTasks, totalTasks }: ProgressOverviewProps) => {
  const mutedForeground = useThemeColor("muted");
  const progressPercent =
    totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

  return (
    <View>
      <Slider
        value={progressPercent}
        minValue={0}
        maxValue={100}
        isDisabled
        animation="disable-all"
      >
        <Slider.Track
          className="h-2 rounded-full"
          style={{ backgroundColor: "#0E0F0C" }}
        >
          <Slider.Fill
            className="rounded-full"
            style={{ backgroundColor: "#FF5A1F" }}
          />
        </Slider.Track>
      </Slider>

      <Text
        style={{
          fontFamily: "Inter-Regular",
          fontSize: 13,
          color: mutedForeground,
          marginTop: 8,
          textAlign: "right",
        }}
      >
        {completedTasks} of {totalTasks} tasks completed · {progressPercent}%
      </Text>
    </View>
  );
};

export default ProgressOverview;
