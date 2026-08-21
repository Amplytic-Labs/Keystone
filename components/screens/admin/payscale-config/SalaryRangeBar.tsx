import React from "react";
import { View } from "react-native";

type SalaryRangeBarProps = {
  min: number;
  max: number;
};

const GLOBAL_MIN = 40000;
const GLOBAL_MAX = 250000;

const SalaryRangeBar = ({ min, max }: SalaryRangeBarProps) => {
  const range = GLOBAL_MAX - GLOBAL_MIN;
  const startPercent = ((min - GLOBAL_MIN) / range) * 100;
  const endPercent = ((max - GLOBAL_MIN) / range) * 100;

  return (
    <View
      style={{
        position: "relative",
        width: "100%",
        height: 8,
        backgroundColor: "#EBE8E0",
        borderRadius: 4,
      }}
    >
      <View
        style={{
          position: "absolute",
          left: `${startPercent}%`,
          width: `${endPercent - startPercent}%`,
          height: "100%",
          backgroundColor: "#FF5A1F",
          borderRadius: 4,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: `${startPercent}%`,
          top: -2,
          width: 12,
          height: 12,
          backgroundColor: "#FF5A1F",
          borderRadius: 6,
          marginLeft: -6,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: `${endPercent}%`,
          top: -2,
          width: 12,
          height: 12,
          backgroundColor: "#FF5A1F",
          borderRadius: 6,
          marginLeft: -6,
        }}
      />
    </View>
  );
};

export default SalaryRangeBar;
