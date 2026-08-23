import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TEAM_AWAY } from "./data";

const StyledFeather = withUniwind(Feather);

type TeamAwayListProps = {
  canApproveReject?: boolean;
  onApprove?: (id: number) => void;
  onReject?: (id: number) => void;
};

const TeamAwayList = ({
  canApproveReject = false,
  onApprove,
  onReject,
}: TeamAwayListProps) => {
  return (
    <View className="px-6 pb-5">
      <View className="flex-row items-center justify-between mb-3">
        <Text className="text-[17px] font-semibold text-foreground" style={{fontFamily: "Inter-SemiBold"}}>
          Team Away
        </Text>
        <Text className="text-[13px] font-semibold text-accent" style={{fontFamily: "Inter-SemiBold"}}>
          View all
        </Text>
      </View>

      <View style={{ gap: 10 }}>
        {TEAM_AWAY.map((member) => {
          const tintColor = member.color + "20";
          return (
            <View
              key={member.id}
              className="bg-surface rounded-[14px] px-3.5 py-3 flex-row items-center"
              style={{ gap: 12 }}
            >
              <View
                className="items-center justify-center"
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 12,
                  backgroundColor: tintColor,
                }}
              >
                <Text
                  className="text-[12px] font-bold"
                  style={{fontFamily: "Inter-Bold", color: member.color }}
                >
                  {member.avatar}
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-[14px] font-semibold text-foreground mb-0.5" style={{fontFamily: "Inter-SemiBold"}}>
                  {member.name}
                </Text>
                <View className="flex-row items-center" style={{ gap: 4 }}>
                  <StyledFeather
                    name="calendar"
                    size={11}
                    color="#8A8A82"
                  />
                  <Text className="text-[12px] font-normal text-muted-foreground" style={{fontFamily: "Inter-Regular"}}>
                    {member.dates}
                  </Text>
                </View>
              </View>

              <Text
                className="text-[11px] font-semibold"
                style={{fontFamily: "Inter-SemiBold", color: member.color,
                  backgroundColor: member.color + "15",
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 9999,
                }}
              >
                {member.type}
              </Text>

              {canApproveReject && (
                <View className="flex-row items-center" style={{ gap: 4, marginLeft: 4 }}>
                  <Pressable
                    onPress={() => onApprove?.(member.id)}
                    hitSlop={6}
                    className="items-center justify-center"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      backgroundColor: "rgba(34, 197, 94, 0.12)",
                    }}
                  >
                    <StyledFeather name="check" size={14} color="#16A34A" />
                  </Pressable>
                  <Pressable
                    onPress={() => onReject?.(member.id)}
                    hitSlop={6}
                    className="items-center justify-center"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      backgroundColor: "rgba(239, 68, 68, 0.12)",
                    }}
                  >
                    <StyledFeather name="x" size={14} color="#DC2626" />
                  </Pressable>
                </View>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
};

export default TeamAwayList;
