import React from "react";
import { View, Text } from "react-native";
import { REVIEWS, STATUS_CONFIG, type Review } from "./data";
import StarRatingRadio from "./StarRatingRadio";

type ReviewListProps = {
  isManagerView: boolean;
};

const ReviewList = ({ isManagerView }: ReviewListProps) => {
  return (
    <View style={{ gap: 10 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: "#0E0F0C",
        }}
      >
        {isManagerView ? "Team Reviews" : "Upcoming Reviews"}
      </Text>

      {REVIEWS.map((review) => {
        const config = STATUS_CONFIG[review.status];
        return (
          <View
            key={review.id}
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 14,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: "#0E0F0C",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontSize: 14,
                  color: "#FFFFFF",
                }}
              >
                {review.avatar}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 14,
                  color: "#0E0F0C",
                  marginBottom: 2,
                }}
              >
                {review.employee}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 12,
                  color: "#8A8A82",
                }}
              >
                {review.role}
              </Text>
            </View>

            <View style={{ alignItems: "flex-end", gap: 4 }}>
              {isManagerView ? (
                <StarRatingRadio
                  value={review.rating}
                  onChange={() => {}}
                  size={14}
                />
              ) : (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <StarRatingRadio
                    value={review.rating}
                    onChange={() => {}}
                    size={14}
                    readonly
                  />
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 14,
                      color: "#0E0F0C",
                    }}
                  >
                    {review.rating}
                  </Text>
                </View>
              )}
              <View
                style={{
                  backgroundColor: config.bg,
                  paddingVertical: 5,
                  paddingHorizontal: 10,
                  borderRadius: 9999,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontSize: 11,
                    color: config.color,
                  }}
                >
                  {config.text}
                </Text>
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

export default ReviewList;
