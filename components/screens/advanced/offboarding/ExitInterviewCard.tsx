import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

type ExitInterviewCardProps = {
  onReschedule: () => void;
  onStart: () => void;
};

const ExitInterviewCard = ({ onReschedule, onStart }: ExitInterviewCardProps) => {
  const background = useThemeColor("background");

  return (
    <View style={{ marginHorizontal: 24, marginTop: 16 }}>
      <View className="bg-surface rounded-[20px] p-[18px]">
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 14,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              backgroundColor: "rgba(34, 197, 94, 0.1)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <StyledFeather name="video" size={18} color="#22C55E" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              className="text-[14px] font-semibold text-foreground"
             style={{fontFamily: "Inter-SemiBold"}}>
              Exit Interview
            </Text>
            <Text
              className="text-[12px] text-muted-foreground"
              style={{ marginTop: 2 }}
            >
              With Alex Rivera (HR Manager)
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            padding: 12,
            backgroundColor: "#F9F8F6",
            borderRadius: 12,
            marginBottom: 14,
          }}
        >
          <StyledFeather name="calendar" size={16} color="#0E0F0C" />
          <Text
            className="text-[13px] font-medium text-foreground"
           style={{fontFamily: "Inter-Medium"}}>
            March 26, 2025 at 2:00 PM
          </Text>
        </View>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={onReschedule}
            hitSlop={4}
            style={({ pressed }) => ({
              flex: 1,
              opacity: pressed ? 0.85 : 1,
              paddingVertical: 12,
              paddingHorizontal: 16,
              backgroundColor: background,
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            })}
          >
            <StyledFeather name="calendar" size={14} color="#0E0F0C" />
            <Text
              className="text-[13px] font-medium text-foreground"
             style={{fontFamily: "Inter-Medium"}}>
              Reschedule
            </Text>
          </Pressable>

          <Pressable
            onPress={onStart}
            hitSlop={4}
            style={({ pressed }) => ({
              flex: 1,
              opacity: pressed ? 0.85 : 1,
              paddingVertical: 12,
              paddingHorizontal: 16,
              backgroundColor: "#0E0F0C",
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            })}
          >
            <StyledFeather name="video" size={14} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 13,
                fontWeight: 600,
                color: "#FFFFFF",
              }}
            >
              Start Interview
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default ExitInterviewCard;
