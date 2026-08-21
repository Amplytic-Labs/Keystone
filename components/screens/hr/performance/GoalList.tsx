import React from "react";
import { View, Text, Pressable } from "react-native";
import { Accordion } from "heroui-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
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
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 10,
        paddingBottom: isLast ? 0 : 10,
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
          marginTop: 1,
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

      <View style={{ flex: 1, gap: 3 }}>
        <Text
          style={{
            fontFamily: "Inter-SemiBold",
            fontSize: 13,
            color: "#0E0F0C",
            lineHeight: 17,
          }}
        >
          {kr.title}
        </Text>
        <Text
          style={{
            fontFamily: "Inter-Regular",
            fontSize: 11,
            color: "#8A8A82",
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
                color: "#8A8A82",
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
                  color: "#FF5A1F",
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
              backgroundColor: "#FFFFFF",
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
                      color: "#0E0F0C",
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
                      color: "#8A8A82",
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
                <Accordion.Indicator iconProps={{ size: 16, color: "#8A8A82" }} />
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
                        color: "#8A8A82",
                      }}
                    >
                      Final Rating:
                    </Text>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-Bold",
                        fontSize: 14,
                        color: "#FF5A1F",
                      }}
                    >
                      {goal.finalRating.toFixed(1)}
                    </Text>
                    <Text
                      style={{
                        fontFamily: "Inter-Regular",
                        fontSize: 10,
                        color: "#8A8A82",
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
                        color: "#8A8A82",
                      }}
                    >
                      Progress
                    </Text>
                    <Text
                      style={{
                        fontFamily: "SpaceGrotesk-SemiBold",
                        fontSize: 13,
                        color: "#0E0F0C",
                      }}
                    >
                      {goal.progress}%
                    </Text>
                  </View>
                  <View
                    style={{
                      width: "100%",
                      height: 8,
                      backgroundColor: "#F4F2EC",
                      borderRadius: 9999,
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        width: `${goal.progress}%`,
                        height: "100%",
                        backgroundColor: goal.color,
                        borderRadius: 9999,
                      }}
                    />
                  </View>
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
                        color: "#8A8A82",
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
                        color: "#8A8A82",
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
                  borderTopColor: "#F4F2EC",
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
                      color: "#0E0F0C",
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
