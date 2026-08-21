import React from "react";
import { View, Text } from "react-native";
import { FEEDBACK_SUMMARY } from "./data";

const FeedbackSummary = () => {
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 18,
        padding: 16,
      }}
    >
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 15,
          color: "#0E0F0C",
          marginBottom: 14,
        }}
      >
        Feedback Summary (This Quarter)
      </Text>

      <View style={{ gap: 10 }}>
        {FEEDBACK_SUMMARY.map((item) => (
          <View
            key={item.type}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
            }}
          >
            <View
              style={{
                flex: 1,
                height: 8,
                backgroundColor: "#F4F2EC",
                borderRadius: 9999,
                overflow: "hidden",
              }}
            >
              <View
                style={{
                  width: `${item.percentage}%`,
                  height: "100%",
                  backgroundColor: item.color,
                  borderRadius: 9999,
                }}
              />
            </View>
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 12,
                color: "#0E0F0C",
                minWidth: 75,
                textAlign: "right",
              }}
            >
              {item.type} ({item.count})
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

export default FeedbackSummary;
