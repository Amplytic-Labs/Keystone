import React, { useState } from "react";
import { View, Text, Pressable, TextInput } from "react-native";
import { withUniwind } from "uniwind";
import Feather from "@react-native-vector-icons/feather";
import { TODAY_CHECK_IN, TODAY_WORK_HOURS, IS_LATE, OVERTIME_HOURS } from "./data";
import { useThemeColor } from "heroui-native";

const StyledFeather = withUniwind(Feather);

const TodayStatusCard = () => {
  const accent = useThemeColor("accent");
  const [isCheckedIn, setIsCheckedIn] = useState(true);
  const [notes, setNotes] = useState("");

  return (
    <View style={{ paddingHorizontal: 24, marginBottom: 24 }}>
      <View
        style={{
          backgroundColor: "#0E0F0C",
          borderRadius: 32,
          padding: 24,
          gap: 20,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontWeight: "400",
              fontSize: 11,
              letterSpacing: 2.2,
              textTransform: "uppercase",
              color: "rgba(244,242,236,0.6)",
            }}
          >
            Today
          </Text>
          <StyledFeather name="clock" size={16} color="#FF5A1F" />
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 8,
                flexShrink: 1,
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontWeight: "700",
                  fontSize: 42,
                  lineHeight: 48,
                  letterSpacing: -1.26,
                  color: accent,
                }}
              >
                {TODAY_CHECK_IN}
              </Text>
              <Text
                style={{
                  fontFamily: "Inter-Regular",
                  fontSize: 13,
                  color: "rgba(244,242,236,0.4)",
                }}
              >
                Check-in
              </Text>
            </View>

            {IS_LATE && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  backgroundColor: "rgba(239, 68, 68, 0.15)",
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: "rgba(239, 68, 68, 0.3)",
                }}
              >
                <StyledFeather name="alert-triangle" size={12} color="#EF4444" />
                <Text
                  style={{
                    fontFamily: "Inter-SemiBold",
                    fontWeight: "600",
                    fontSize: 11,
                    letterSpacing: 0.5,
                    color: "#EF4444",
                  }}
                >
                  LATE
                </Text>
              </View>
            )}
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "baseline",
              gap: 8,
            }}
          >
            <Text
              style={{
                fontFamily: "SpaceGrotesk-Medium",
                fontWeight: "500",
                fontSize: 20,
                color: "rgba(244,242,236,0.35)",
              }}
            >
              --:-- --
            </Text>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 13,
                color: "rgba(244,242,236,0.35)",
              }}
            >
              Check-out
            </Text>
          </View>
        </View>

        <View
          style={{
            width: "100%",
            height: 1,
            backgroundColor: "rgba(244,242,236,0.1)",
          }}
        />

        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View style={{ gap: 4 }}>
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: "rgba(244,242,236,0.5)",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Work Hours
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "baseline",
                gap: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "SpaceGrotesk-Bold",
                  fontWeight: "700",
                  fontSize: 22,
                  color: "#F4F2EC",
                }}
              >
                {TODAY_WORK_HOURS}
              </Text>

              {OVERTIME_HOURS && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 3,
                    paddingHorizontal: 8,
                    paddingVertical: 2,
                    backgroundColor: "rgba(90, 169, 90, 0.15)",
                    borderRadius: 6,
                    borderWidth: 1,
                    borderColor: "rgba(90, 169, 90, 0.3)",
                  }}
                >
                  <StyledFeather name="watch" size={10} color="#5AA95A" />
                  <Text
                    style={{
                      fontFamily: "Inter-SemiBold",
                      fontWeight: "600",
                      fontSize: 10,
                      color: "#5AA95A",
                    }}
                  >
                    +{OVERTIME_HOURS} OT
                  </Text>
                </View>
              )}
            </View>
          </View>

          <Pressable
            onPress={() => setIsCheckedIn(!isCheckedIn)}
            hitSlop={4}
            style={({ pressed }) => ({
              opacity: pressed ? 0.92 : 1,
              paddingHorizontal: 18,
              paddingVertical: 8,
              backgroundColor: isCheckedIn ? "#0E0F0C" : "#FF5A1F",
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
            })}
          >
            <Text
              style={{
                fontFamily: "Inter-SemiBold",
                fontWeight: "600",
                fontSize: 13,
                color: "#FFFFFF",
                letterSpacing: 0.3,
              }}
            >
              {isCheckedIn ? "Check Out" : "Check In"}
            </Text>
          </Pressable>
        </View>

        <View
          style={{
            width: "100%",
            height: 1,
            backgroundColor: "rgba(244,242,236,0.1)",
          }}
        />

        <View style={{ gap: 8 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
            }}
          >
            <StyledFeather
              name="message-square"
              size={14}
              color="rgba(244,242,236,0.5)"
            />
            <Text
              style={{
                fontFamily: "Inter-Regular",
                fontSize: 11,
                color: "rgba(244,242,236,0.5)",
                textTransform: "uppercase",
                letterSpacing: 0.5,
              }}
            >
              Exception Notes
            </Text>
          </View>

          <TextInput
            value={notes}
            onChangeText={setNotes}
            placeholder="Add a note... (e.g., Late by 15 mins, Work from home)"
            placeholderTextColor="rgba(244,242,236,0.3)"
            multiline
            maxLength={200}
            style={{
              width: "100%",
              minHeight: 52,
              maxHeight: 80,
              paddingHorizontal: 14,
              paddingVertical: 12,
              backgroundColor: "rgba(244,242,236,0.06)",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "rgba(244,242,236,0.12)",
              color: "#F4F2EC",
              fontFamily: "Inter-Regular",
              fontSize: 13,
              lineHeight: 19.5,
              textAlignVertical: "top",
            }}
          />

          <Text
            style={{
              fontFamily: "Inter-Regular",
              fontSize: 10,
              color: "rgba(244,242,236,0.3)",
              textAlign: "right",
            }}
          >
            {notes.length}/200
          </Text>
        </View>
      </View>
    </View>
  );
};

export default TodayStatusCard;
