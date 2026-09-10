import React from "react";
import { View, Text } from "react-native";
import StarRatingRadio from "./StarRatingRadio";
import { useThemeColor } from "heroui-native";
import { STATUS_CONFIG, type ReviewRow } from "./data";
import { initialsFromName, formatDate } from "./data";

type ReviewListProps = {
  reviews: ReviewRow[];
  userMap: Record<string, { full_name: string; job_title: string | null }>;
  reviewerMap: Record<string, string>;
  isManagerView: boolean;
};

const ReviewList = ({
  reviews,
  userMap,
  reviewerMap,
  isManagerView,
}: ReviewListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const surface = useThemeColor("surface");

  return (
    <View style={{ gap: 10 }}>
      <Text
        style={{
          fontFamily: "SpaceGrotesk-SemiBold",
          fontSize: 17,
          color: foreground,
        }}
      >
        {isManagerView ? "All Reviews" : "Upcoming Reviews"}
      </Text>

      {reviews.length === 0 ? (
        <View
          style={{
            backgroundColor: surface,
            borderRadius: 16,
            padding: 24,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: mutedForeground,
              textAlign: "center",
            }}
          >
            No reviews scheduled for this cycle.
          </Text>
        </View>
      ) : (
        reviews.map((review) => {
          const config = STATUS_CONFIG[review.status] || STATUS_CONFIG.pending;
          const reviewee = userMap[review.user_id] || { full_name: "Unknown", job_title: null };
          const reviewerName = reviewerMap[review.reviewer_id] || "Unknown";
          const name = reviewee.full_name;
          return (
            <View
              key={review.$id}
              style={{
                backgroundColor: surface,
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
                  {initialsFromName(name)}
                </Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: "SpaceGrotesk-SemiBold",
                    fontSize: 14,
                    color: foreground,
                    marginBottom: 2,
                  }}
                  numberOfLines={1}
                >
                  {name}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 12,
                    color: mutedForeground,
                  }}
                  numberOfLines={1}
                >
                  {reviewee.job_title || "—"} · Reviewer: {reviewerName}
                </Text>
                <Text
                  style={{
                    fontFamily: "Inter-Regular",
                    fontSize: 11,
                    color: mutedForeground,
                    marginTop: 2,
                  }}
                >
                  {review.type} · Last: {formatDate(review.last_review_date)} · Next: {formatDate(review.next_review_date)}
                </Text>
              </View>

              <View style={{ alignItems: "flex-end", gap: 4 }}>
                {review.rating !== null && review.rating !== undefined ? (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <StarRatingRadio value={review.rating} onChange={() => {}} size={14} readonly />
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-SemiBold",
                        fontSize: 14,
                        color: foreground,
                      }}
                    >
                      {review.rating}
                    </Text>
                  </View>
                ) : (
                  <Text
                    style={{
                      fontFamily: "Inter-Regular",
                      fontSize: 12,
                      color: mutedForeground,
                    }}
                  >
                    Unrated
                  </Text>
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
        })
      )}
    </View>
  );
};

export default ReviewList;
