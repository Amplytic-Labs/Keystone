import React, { useState } from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { Accordion, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar } from "@/components/common/charts";
import StarRatingRadio from "./StarRatingRadio";
import { STATUS_CONFIG, type GoalRow, type KeyResultRow } from "./data";
import { initialsFromName, formatDate } from "./data";

const StyledFeather = withUniwind(Feather);

type GoalListProps = {
  goals: GoalRow[];
  keyResultsByGoal: Record<string, KeyResultRow[]>;
  ownerMap: Record<string, string>;
  isManagerView: boolean;
  canManage: boolean;
  onRateKR: (goal: GoalRow, kr: KeyResultRow, rating: number) => void;
};

const StatusBadge = ({ status }: { status: string }) => {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.goals_pending;
  return (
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
  );
};

const KeyResultRow = ({
  kr,
  isLast,
  isManagerView,
  onRate,
}: {
  kr: KeyResultRow;
  isLast: boolean;
  isManagerView: boolean;
  onRate: (rating: number) => void;
}) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const separator = useThemeColor("separator");
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        paddingBottom: isLast ? 0 : 10,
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
          marginTop: 1,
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

      <View style={{ flex: 1, gap: 3 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: foreground,
            lineHeight: 17,
          }}
        >
          {kr.title}
        </Text>
        {kr.description ? (
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 11,
              color: mutedForeground,
              lineHeight: 14,
            }}
          >
            {kr.description}
          </Text>
        ) : null}

        {isManagerView ? (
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
                fontSize: 10,
                color: mutedForeground,
              }}
            >
              Rate:
            </Text>
            <StarRatingRadio value={kr.rating} onChange={onRate} size={15} />
            {kr.rating !== null && kr.rating !== undefined && (
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-SemiBold",
                  fontSize: 11,
                  color: accent,
                }}
              >
                {kr.rating.toFixed(1)}
              </Text>
            )}
          </View>
        ) : (
          kr.rating !== null &&
          kr.rating !== undefined && (
            <View style={{ marginTop: 4 }}>
              <StarRatingRadio value={kr.rating} onChange={() => {}} size={12} readonly />
            </View>
          )
        )}
      </View>
    </View>
  );
};

const GoalList = ({
  goals,
  keyResultsByGoal,
  ownerMap,
  isManagerView,
  canManage,
  onRateKR,
}: GoalListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 104, 80);

  if (goals.length === 0) {
    return (
      <View
        style={{
          backgroundColor: surface,
          borderRadius: 16,
          padding: 24,
          alignItems: "center",
          gap: 6,
        }}
      >
        <StyledFeather name="target" size={28} color="#8A8A82" />
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 13,
            color: mutedForeground,
            textAlign: "center",
          }}
        >
          No goals yet for this cycle.
        </Text>
      </View>
    );
  }

  return (
    <Accordion
      selectionMode="multiple"
      variant="default"
      hideSeparator
      style={{ gap: 12 }}
    >
      {goals.map((goal) => {
        const krs = keyResultsByGoal[goal.$id] || [];
        const totalWeight = krs.reduce((sum, kr) => sum + (kr.weight || 0), 0);
        const isWeightComplete = totalWeight === 100;
        const finalRating = goal.final_rating;
        const ownerName = ownerMap[goal.user_id] || "Unknown";

        return (
          <Accordion.Item
            key={goal.$id}
            value={goal.$id}
            style={{
              backgroundColor: surface,
              borderRadius: 18,
              overflow: "hidden",
            }}
          >
            <Accordion.Trigger style={{ padding: 16, gap: 12 }}>
              <View style={{ flex: 1 }}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 11,
                      color: accent,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {goal.category || "Goal"}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "SpaceGrotesk-SemiBold",
                      fontSize: 15,
                      color: foreground,
                      marginTop: 4,
                      lineHeight: 20,
                    }}
                  >
                    {goal.title}
                  </Text>
                  {goal.description ? (
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 11,
                        color: mutedForeground,
                        marginTop: 2,
                        lineHeight: 14,
                      }}
                    >
                      {goal.description}
                    </Text>
                  ) : null}
                </View>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <StatusBadge status={goal.status} />
                <Accordion.Indicator iconProps={{ size: 16, color: mutedForeground }} />
              </View>
            </Accordion.Trigger>

            <Accordion.Content style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
              <View style={{ gap: 12 }}>
                {finalRating !== null && finalRating !== undefined && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      backgroundColor: "rgba(255, 90, 31, 0.08)",
                      borderRadius: 10,
                      paddingVertical: 8,
                      paddingHorizontal: 12,
                    }}
                  >
                    <StyledFeather name="award" size={14} color="#FF5A1F" />
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 11,
                        color: mutedForeground,
                      }}
                    >
                      Final Rating:
                    </Text>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-Bold",
                        fontSize: 14,
                        color: accent,
                      }}
                    >
                      {finalRating.toFixed(2)}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 10,
                        color: mutedForeground,
                      }}
                    >
                      / 5.0
                    </Text>
                  </View>
                )}

                <View>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 12,
                        color: mutedForeground,
                      }}
                    >
                      Progress
                    </Text>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-SemiBold",
                        fontSize: 13,
                        color: foreground,
                      }}
                    >
                      {goal.progress || 0}%
                    </Text>
                  </View>
                  <ProgressBar
                    progress={goal.progress || 0}
                    width={barWidth}
                    height={8}
                    color={goal.status === "rated" || goal.status === "closed" ? "#22C55E" : "#FF5A1F"}
                    trackColor="#F4F2EC"
                    radius={9999}
                  />
                </View>

                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <StyledFeather name="calendar" size={12} color="#8A8A82" />
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 12,
                        color: mutedForeground,
                      }}
                    >
                      Due: {formatDate(goal.due_date)}
                    </Text>
                  </View>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderRadius: 6,
                        backgroundColor: "#0E0F0C",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: "SpaceGrotesk-Bold",
                          fontSize: 9,
                          color: "#FFFFFF",
                        }}
                      >
                        {initialsFromName(ownerName)}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 11,
                        color: mutedForeground,
                      }}
                    >
                      {ownerName}
                    </Text>
                  </View>
                </View>
              </View>

              <View
                style={{
                  borderTopWidth: 1,
                  borderTopColor: separator,
                  marginTop: 14,
                  paddingTop: 14,
                  backgroundColor: "#FAFAF8",
                  marginHorizontal: -16,
                  paddingHorizontal: 16,
                  paddingBottom: 4,
                  marginBottom: -14,
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 10,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 12,
                      color: foreground,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    Key Results
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontSize: 10,
                      color: isWeightComplete ? "#22C55E" : "#FF5A1F",
                    }}
                  >
                    Weights: {totalWeight}/100%
                  </Text>
                </View>

                <View style={{ gap: 10 }}>
                  {krs.length === 0 ? (
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 12,
                        color: mutedForeground,
                        paddingVertical: 8,
                      }}
                    >
                      No key results defined.
                    </Text>
                  ) : (
                    krs.map((kr, idx) => (
                      <KeyResultRow
                        key={kr.$id}
                        kr={kr}
                        isLast={idx === krs.length - 1}
                        isManagerView={isManagerView && canManage}
                        onRate={(rating) => onRateKR(goal, kr, rating)}
                      />
                    ))
                  )}
                </View>
              </View>
            </Accordion.Content>
          </Accordion.Item>
        );
      })}
    </Accordion>
  );
};

export default GoalList;
