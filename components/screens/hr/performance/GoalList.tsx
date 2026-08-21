import React from "react";
import { View, Text, Pressable, useWindowDimensions } from "react-native";
import { Accordion, useThemeColor } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { ProgressBar } from "@/components/common/charts";
import { GOALS, STATUS_CONFIG, type Goal, type KeyResult } from "./data";
import StarRatingRadio from "./StarRatingRadio";

const StyledFeather = withUniwind(Feather);

type GoalListProps = {
  isManagerView: boolean;
  onRateChange: (goalId: number, krIndex: number, rating: number) => void;
  goals: Goal[];
};

const StatusBadge = ({ status }: { status: Goal["status"] }) => {
  const config = STATUS_CONFIG[status];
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
  kr: KeyResult;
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
            <StarRatingRadio
              value={kr.rating}
              onChange={onRate}
              size={15}
            />
            {kr.rating !== undefined && (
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

const GoalList = ({ isManagerView, onRateChange, goals }: GoalListProps) => {
  const foreground = useThemeColor("foreground");
  const mutedForeground = useThemeColor("muted");
  const accent = useThemeColor("accent");
  const surface = useThemeColor("surface");
  const separator = useThemeColor("separator");
  const { width: screenWidth } = useWindowDimensions();
  const barWidth = Math.max(screenWidth - 104, 80);
  return (
    <Accordion
      selectionMode="multiple"
      variant="default"
      hideSeparator
      style={{ gap: 12 }}
    >
      {goals.map((goal) => {
        const totalWeight = goal.keyResults.reduce(
          (sum, kr) => sum + kr.weight,
          0,
        );
        const isWeightComplete = totalWeight === 100;

        return (
          <Accordion.Item
            key={goal.id}
            value={goal.id.toString()}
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
                      color: goal.color,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {goal.category}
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
                {goal.finalRating !== undefined && (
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
                      {goal.finalRating.toFixed(1)}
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
                      {goal.progress}%
                    </Text>
                  </View>
                  <ProgressBar
                    progress={goal.progress}
                    width={barWidth}
                    height={8}
                    color={goal.color}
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
                      Due: {goal.dueDate}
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
                        {goal.ownerAvatar}
                      </Text>
                    </View>
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 11,
                        color: mutedForeground,
                      }}
                    >
                      {goal.owner}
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
                  paddingBottom: 0,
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
                  {goal.keyResults.map((kr, idx) => (
                    <KeyResultRow
                      key={idx}
                      kr={kr}
                      isLast={idx === goal.keyResults.length - 1}
                      isManagerView={isManagerView}
                      onRate={(rating) => onRateChange(goal.id, idx, rating)}
                    />
                  ))}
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
