import React from "react";
import { View, Text, Pressable } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import {
  MOOD_OPTIONS,
  getMoodMessage,
  type MoodOption,
} from "./data";

const StyledFeather = withUniwind(Feather);

type MoodCheckInCardProps = {
  selectedMood: number | null;
  checkedInToday: boolean;
  onSelectMood: (value: number) => void;
};

const MoodCheckInCard = ({
  selectedMood,
  checkedInToday,
  onSelectMood,
}: MoodCheckInCardProps) => {
  const activeMood: MoodOption | undefined = selectedMood
    ? MOOD_OPTIONS.find((m) => m.value === selectedMood)
    : undefined;

  return (
    <View
      style={{
        marginHorizontal: 20,
        borderRadius: 24,
        padding: 20,
        overflow: "hidden",
        backgroundColor: checkedInToday ? "#DCFCE7" : "#FEF3C7",
      }}
    >
      {!checkedInToday ? (
        <View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              marginBottom: 12,
            }}
          >
            <StyledFeather name="sun" size={20} color="#D97706" />
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontSize: 15,
                color: "#1F2937",
              }}
            >
              How are you feeling today?
            </Text>
          </View>
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 13,
              color: "#4B5563",
              marginBottom: 16,
            }}
          >
            Take a moment to check in with yourself
          </Text>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
            {MOOD_OPTIONS.map((mood) => {
              const selected = selectedMood === mood.value;
              return (
                <Pressable
                  key={mood.value}
                  onPress={() => onSelectMood(mood.value)}
                  hitSlop={4}
                  style={({ pressed }) => ({
                    flex: 1,
                    alignItems: "center",
                    gap: 6,
                    paddingVertical: 12,
                    borderRadius: 16,
                    backgroundColor: selected ? "#FFFFFF" : "transparent",
                    opacity: pressed ? 0.9 : 1,
                  })}
                >
                  <Text style={{ fontSize: 28 }}>{mood.emoji}</Text>
                  <Text
                    style={{
                      fontFamily: "Inter-Medium",
                      fontSize: 10,
                      color: "#4B5563",
                    }}
                  >
                    {mood.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={{ alignItems: "center", paddingVertical: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 9999,
              backgroundColor: "rgba(255, 255, 255, 0.8)",
              marginBottom: 8,
            }}
          >
            <StyledFeather name="check-circle" size={16} color="#22C55E" />
            <Text
              style={{
                fontFamily: "Inter-Medium",
                fontSize: 13,
                color: "#15803D",
              }}
            >
              Checked In Today!
            </Text>
          </View>
          {activeMood && (
            <View
              style={{
                marginTop: 12,
                paddingHorizontal: 16,
                paddingVertical: 12,
                borderRadius: 12,
                backgroundColor: "rgba(255, 255, 255, 0.6)",
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 36, marginBottom: 4 }}>
                {activeMood.emoji}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Medium",
                  fontSize: 13,
                  color: "#374151",
                  textAlign: "center",
                }}
              >
                {getMoodMessage(activeMood.value)}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

export default MoodCheckInCard;
