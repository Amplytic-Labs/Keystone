import React from "react";
import { View, Text } from "react-native";
import StarRating from "./StarRating";
import type { KeyResult } from "./data";
import { useThemeColor } from "heroui-native";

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
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const separator = useThemeColor("separator");
  const isLast = index >= total - 1;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        paddingVertical: 10,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: separator,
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
            color: accent,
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
            color: foreground,
            lineHeight: 18,
          }}
        >
          {kr.title}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 12,
            color: mutedForeground,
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
                color: mutedForeground,
              }}
            >
              Rating:
            </Text>
            <StarRating
              value={kr.rating ?? undefined}
              onChange={onRateChange}
              size={16}
            />
            {kr.rating !== undefined ? (
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 12,
                  color: accent,
                }}
              >
                {(kr.rating ?? 0).toFixed(1)}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default KeyResultItem;
