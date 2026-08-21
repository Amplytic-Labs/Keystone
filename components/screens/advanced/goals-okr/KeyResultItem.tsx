import React from "react";
import { View, Text } from "react-native";
import StarRating from "./StarRating";
import type { KeyResult } from "./data";

type KeyResultItemProps = {
  kr: KeyResult;
  index: number;
  total: number;
  showRating: boolean;
  onRateChange?: (rating: number) => void;
};

const KeyResultItem = ({
  kr,
  index,
  total,
  showRating,
  onRateChange,
}: KeyResultItemProps) => {
  const isLast = index >= total - 1;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        paddingVertical: 10,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: "#F4F2EC",
      }}
    >
      <View
        style={{
          minWidth: 36,
          height: 22,
          borderRadius: 6,
          backgroundColor: "rgba(255, 90, 31, 0.1)",
          alignItems: "center",
          justifyContent: "center",
          marginTop: 2,
          paddingHorizontal: 4,
        }}
      >
        <Text
          style={{
            fontFamily: "SpaceGrotesk-Bold",
            fontSize: 11,
            color: "#FF5A1F",
          }}
        >
          {kr.weight}%
        </Text>
      </View>

      <View style={{ flex: 1, gap: 4 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: "#0E0F0C",
            lineHeight: 18,
          }}
        >
          {kr.title}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: "#8A8A82",
            lineHeight: 16,
          }}
        >
          {kr.description}
        </Text>

        {showRating ? (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginTop: 6,
            }}
          >
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 11,
                color: "#8A8A82",
              }}
            >
              Rating:
            </Text>
            <StarRating
              value={kr.rating}
              onChange={onRateChange}
              size={16}
            />
            {kr.rating !== undefined ? (
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 12,
                  color: "#FF5A1F",
                }}
              >
                {kr.rating.toFixed(1)}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default KeyResultItem;
