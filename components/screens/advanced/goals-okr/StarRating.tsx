import React from "react";
import { View, Text, Pressable } from "react-native";
import Svg, { Path } from "react-native-svg";

type StarRatingProps = {
  value: number | undefined;
  onChange?: (rating: number) => void;
  readonly?: boolean;
  size?: number;
};

const StarIcon = ({
  size,
  filled,
  color,
}: {
  size: number;
  filled: boolean;
  color: string;
}) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2l2.95 6.7 7.05.61-5.36 4.62 1.6 7.07L12 17.27l-6.24 3.73 1.6-7.07L2 9.31l7.05-.61L12 2z"
        fill={filled ? color : "none"}
        stroke={color}
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </Svg>
  );
};

const StarRating = ({ value, onChange, readonly = false, size = 16 }: StarRatingProps) => {
  return (
    <View style={{ flexDirection: "row", gap: 2 }}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isFilled = (value ?? 0) >= star;
        const color = isFilled ? "#FF5A1F" : "#D4D2CA";
        return (
          <Pressable
            key={star}
            onPress={() => !readonly && onChange?.(star)}
            hitSlop={4}
            style={({ pressed }) => ({ opacity: pressed && !readonly ? 0.7 : 1 })}
          >
            <StarIcon size={size} filled={isFilled} color={color} />
          </Pressable>
        );
      })}
    </View>
  );
};

export default StarRating;
